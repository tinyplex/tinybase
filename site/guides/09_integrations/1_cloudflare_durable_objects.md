# Cloudflare Durable Objects

[Durable Objects](https://developers.cloudflare.com/durable-objects/) are a new
type of serverless compute platform from Cloudflare, and provide a way to run
stateful applications in a serverless environment, without needing to manage
infrastructure.

## What Are Durable Objects?

Each Durable Object can function as a WebSocket server, so it can co-ordinate
messages between multiple clients. But importantly, it also has private,
transactional and strongly consistent storage attached. Combined with a TinyBase
Store on the client, and using the built-in synchronization and persistence
functionality, this gives you an full-stack way to build complex, real-time,
multi-device (and even collaborative) apps.

![Durable Objects](/durable.svg 'Durable Objects')

As this guide hopefully shows, this can be done with minimal effort!

## Getting Started with Vite

The quickest way to get started with TinyBase and Cloudflare Durable Objects is
to use the Durable Objects option in the [`create-tinybase`
tool](https://github.com/tinyplex/create-tinybase). This will set up a Vite app
with synchronization to a Durable Object on a local server, and local
persistence in the browser.

## How It All Works

### Client: Persistence and Synchronization

On the client, we create a simple TinyBase MergeableStore to encapsulate the
data we need for the app. The following are simplified extracts of the code in
the `App.tsx` file of the Vite template:

```js ignore
export const App = () => {
  const store = useCreateMergeableStore(createMergeableStore);
  // ...
```

(Because the template is using React, we use the `useCreateMergeableStore` hook
so it's not re-created on every render.)

We also create a local Persister so that if the client goes offline, and the
browser window is refreshed, changes will have been cached locally in session
storage, with a key 'foo':

```js ignore
// ...
useCreatePersister(
  store,
  (store) => createLocalPersister(store, 'foo'),
  [],
  (persister) => persister.startAutoPersisting(/* any initial contents */),
);
// ...
```

More interestingly, we also set up a Synchronizer that connects to the
Cloudflare installation, on a path that also happens to be called 'foo':

```js ignore
// ...
useCreateSynchronizer(store, async (store) => {
  const synchronizer = await createWsSynchronizer(
    store,
    new WebSocket('wss://example.com/foo'),
  );
  await synchronizer.startSync();
  return synchronizer;
});
```

Those simple lines are enough to have the Store attempt to synchronize itself
with the common Durable Object called `/foo` on the server.

### Server: Worker and Durable Object

On the server, Cloudflare needs us to configure a worker and Durable Object. It
will help if you are familiar with these concepts already - and if not, start
with the documentation
[here](https://developers.cloudflare.com/durable-objects/get-started/walkthrough/).

Following the instructions above, you'll have a `wrangler.toml` file containing
the configuration for your worker and the Durable Object. In there you'll need
to bind a namespace of Durable Objects to a class, something like:

```toml
[[durable_objects.bindings]]
name = "TinyBaseDurableObjects"
class_name = "TinyBaseDurableObject"

[[migrations]]
tag = "v1"
new_classes = ["TinyBaseDurableObject"]
```

(Again, take a look at the contents of the Vite template for the full
configuration file.)

In the main worker file, probably called `index.js` or `index.ts`, you'll need
to configure the worker as the default export from the file. TinyBase provides a
convenience getWsServerDurableObjectFetch function that will create a `fetch`
method that routes WebSocket requests based on the path of the URL:

```js ignore
export default {
  fetch: getWsServerDurableObjectFetch('TinyBaseDurableObjects'),
};
```

In here, the argument is the namespace containing your bound Durable Objects.

Now we need to create the Durable Object itself. This can be as simple as simply
extending TinyBase's WsServerDurableObject class:

```js ignore
export class TinyBaseDurableObject extends WsServerDurableObject {
  // ...
}
```

This sets up synchronization between any clients that connect to this common
`/foo` path so that their Store data stays in sync.

But if all your clients disconnect and flush their locally-stored data, it is
technically possible to lose it all! So it's also a good idea to have the
Durable Object store a synchronized copy too. We do this by overriding the
createPersister method.

For new Durable Object namespaces, Cloudflare recommends using SQLite storage,
which offers better pricing and performance compared to the legacy key-value
storage. To use SQLite storage, you'll need to configure your Durable Object
class in your `wrangler.toml` file:

```toml
[[migrations]]
tag = "v1"
new_sqlite_classes = ["TinyBaseDurableObject"]
```

Then create the persister using the recommended SQL storage. The
`createDurableObjectSqlStoragePersister` supports several persistence modes:

#### JSON Mode (Default)

Stores the entire Store as JSON in a single database row. This is efficient for
smaller stores and uses fewer database writes, but may hit Cloudflare's 2MB row
limit for very large stores.

```js ignore
// ...
createPersister() {
  return createDurableObjectSqlStoragePersister(
    createMergeableStore(),
    this.ctx.storage.sql,
  );
}
// ...
```

#### Fragmented Mode

Stores each table's metadata, row data, and values as separate database rows.
Use this mode if you're concerned about hitting Cloudflare's 2MB row limit with
large stores in JSON mode. This mode creates more database writes than JSON mode
but avoids row size limitations:

From TinyBase v9.0 onward, fragmented mode stores one SQL row per TinyBase Row
instead of one SQL row per Cell. Existing cell-level fragmented data is still
loaded and is cleaned up when each Row is next saved, but newly saved row-level
data is not designed to be read by older TinyBase versions.

```js ignore
// ...
createPersister() {
  return createDurableObjectSqlStoragePersister(
    createMergeableStore(),
    this.ctx.storage.sql,
    {mode: 'fragmented'},
  );
}
// ...
```

The `createDurableObjectSqlStoragePersister` function supports several optional
parameters for more advanced use cases.

If you need a custom table name, you can specify a custom table name for the
JSON serialization mode:

```js ignore
// ...
createPersister() {
  return createDurableObjectSqlStoragePersister(
    createMergeableStore(),
    this.ctx.storage.sql,
    'my_app_data', // Custom table name
  );
}
// ...
```

You can use fragmented mode with a custom storage prefix:

```js ignore
// ...
createPersister() {
  return createDurableObjectSqlStoragePersister(
    createMergeableStore(),
    this.ctx.storage.sql,
    {mode: 'fragmented', storagePrefix: 'my_app_'},
  );
}
// ...
```

Empty prefixes and those containing only lower-case ASCII letters, digits, and
underscores are used as-is. Other prefixes are encoded so distinct prefixes
cannot resolve to the same tables, including under SQLite's case-insensitive
identifier rules.

Tables created for prefixes that are now encoded, including uppercase
prefixes and those previously changed by lossy sanitization, are not copied
automatically because their names may legitimately belong to another prefix.
Migrate those tables explicitly before using the new prefix.

And for debugging and logging, you can add SQL command logging and error
handling. This is useful for development:

```js ignore
// ...
createPersister() {
  return createDurableObjectSqlStoragePersister(
    createMergeableStore(),
    this.ctx.storage.sql,
    'my_app_data',
    (sql, params) => console.log('SQL:', sql, params), // Log SQL commands
    (error) => console.error('Persistence error:', error), // Handle errors
  );
}
// ...
```

Alternatively, if you're using an existing Durable Object namespace with
key-value storage, you can use the legacy persister:

```js ignore
// ...
createPersister() {
  return createDurableObjectStoragePersister(
    createMergeableStore(),
    this.ctx.storage,
  );
}
// ...
```

In this method, all we need to do is create a MergeableStore (that will reside
in the Durable Object memory whenever it is running and not hibernated), and
indicate how it will be persisted. The DurableObjectSqlStoragePersister is
dedicated to storing a TinyBase Store in Durable Object SQLite storage, while
the DurableObjectStoragePersister uses the legacy key-value storage.

With this in place you now have the full set up! The clients are storing a local
copy of the TinyBase data so they can go offline and reload without loss of
data; and the server is also storing a copy of the data in Durable Object
storage. When online, the clients will connect to the worker, which routes the
request to the Durable Object indicated by the URL path, and synchronization
between them all keeps them each up-to-date!

### Using The Data On The Server

The Durable Object can also read and change the data itself. New in TinyBase
v10.2, its getPersister method returns the Persister that you created, and so
also the MergeableStore that the clients are synchronizing with. For example,
you can add a method to the Durable Object that your Worker can call:

```js ignore
// ...
closeShop() {
  this.getPersister().getStore().setValue('open', false);
}
// ...
```

Every client is sent the changes that you make to the MergeableStore, and they
are saved. They are not checked by the canWriteCell method and
canWriteValue method, which only decide what clients can write.

Use this method rather than keeping the Persister or the MergeableStore in a
field of your class. The createPersister method is called while the Durable
Object is being constructed, and your class's fields are only initialized after
that - which discards whatever the method put in them.

If you delete everything that the Durable Object has stored, destroy the
Persister first, so that it does not save anything again afterwards:

```js ignore
// ...
async deleteShop() {
  await this.getPersister().destroy();
  await this.ctx.storage.deleteAll();
}
// ...
```

### Closing Clients

The authorize method of the Durable Object decides which clients can join its
path, as described in the Using A Synchronizer guide. To remove a client that
has already joined, such as when its user logs out, use the closeClient method.
The getClientAccess method returns what the authorize method returned for each
client, even if the Durable Object has hibernated since:

```js ignore
// ...
closeUser(user) {
  this.getClientIds().forEach((clientId) => {
    if (this.getClientAccess(clientId)?.context.user == user) {
      this.closeClient(clientId, 4001, 'Logged out');
    }
  });
}
// ...
```

Before closing a client, make sure that the authorize method would now refuse
it, since it may try to connect again.

## Final Notes

The choice between SQLite and key-value storage affects the data limitations and
configuration options:

- **SQLite storage** (recommended): Uses SQL tables to store TinyBase data with
  structured tables for tables and values, including proper CRDT metadata. This
  provides better performance and pricing. The SQLite persister supports JSON
  serialization mode (default), fragmented mode for avoiding the 2MB row limit.

- **Key-value storage** (legacy): Has limitations on the data that can be stored
  in each key. The DurableObjectStoragePersister uses one key per TinyBase
  Value, one key per Cell, one key per Row, and one key per Table. The main
  caution is to ensure that each individual TinyBase Cell and Value data does
  not exceed the 128 KiB limit.

**When to use SQLite Fragmented Mode**: If you have a large TinyBase Store that might
approach or exceed Cloudflare's 2MB row limit when serialized as JSON, use SQLite storage in
fragmented mode. JSON mode uses significantly fewer database writes and is more
efficient for smaller stores, but fragmented mode provides better scalability
for very large datasets by storing each piece of data in separate rows.

The WsServerDurableObject is an overridden implementation of the DurableObject
class, so you can have access to its members as well as the TinyBase-specific
methods. If you are using the storage for other data, you may want to configure
a custom table name or use tabular mode to ensure you don't accidentally collide
with other data.

Also, always remember to call the `super` implementations of the methods that
TinyBase uses (the constructor, `fetch`, `webSocketMessage`, and
`webSocketClose`) if you further override them.

Finally, the WsServerDurableObject uses hibernation, which is a Cloudflare
feature to minimize the amount of memory used by your Durable Object. After a
small amount of time with no WebSocket activity, it will be 'hibernated' even
though the WebSockets stay connected. This means that the in-memory TinyBase
Store will be removed (which is a good thing for your Cloudflare usage!) and
then re-created with the Persister when new activity arrives. This lifecycle
should be transparent, but should be understood if you want to debug certain
Durable Object behaviors.
