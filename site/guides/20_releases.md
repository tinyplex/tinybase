# Releases

This is a reverse chronological list of the major TinyBase releases, with
highlighted features.

---

# v10.2

## Keeping Deletions In JSON

A MergeableStore marks a Cell or Value that has been deleted with an `undefined`
value in its MergeableContent and MergeableChanges. Plain JSON turns that into
`null`, which is a valid Cell or Value, and so a deleted Cell or Value came back
as a `null` one when content serialized with `JSON.stringify` alone was set or
merged into another MergeableStore. The new
jsonStringWithUndefined function and jsonParseWithUndefined function keep them
deleted:

```js
import {
  createMergeableStore,
  jsonParseWithUndefined,
  jsonStringWithUndefined,
} from 'tinybase';

const petStore = createMergeableStore();
petStore.setRow('pets', 'fido', {species: 'dog'}).delRow('pets', 'fido');
const petJson = jsonStringWithUndefined(petStore.getMergeableContent());

const restoredPetStore = createMergeableStore();
restoredPetStore.setMergeableContent(jsonParseWithUndefined(petJson));
console.log(restoredPetStore.getTables());
// -> {}
```

They serialize `undefined` in the same way that TinyBase's own Persisters and
Synchronizers do. The example of a custom Persister in the documentation of the
createCustomPersister function now uses them too, since following it with a
MergeableStore had the same problem, and the Custom Persistence guide now shows
how to persist a MergeableStore with them.

## Closing Clients

A server only authorizes a client as it joins a path. So until now, there was no
way to remove one that was later no longer allowed there, such as when its user
logs out. The new getClientAccess method of the WsServer returns the access that
a client was given, including its context, and the new closeClient method closes
it:

```js
import {createWsSynchronizer} from 'tinybase/synchronizers/synchronizer-ws-client';
import {createWsServer} from 'tinybase/synchronizers/synchronizer-ws-server';
import {WebSocket, WebSocketServer} from 'ws';

const users = new Set(['alice', 'bob']);
const getUser = (request) =>
  new URL(request.url, 'http://localhost').searchParams.get('user');

const clinicServer = createWsServer(new WebSocketServer({port: 8054}), {
  authorize: (pathId, request) =>
    users.has(getUser(request))
      ? {context: {user: getUser(request)}}
      : undefined,
});

const aliceWebSocket = new WebSocket('ws://localhost:8054/clinic?user=alice');
aliceWebSocket.on('close', (code, reason) => console.log(`${code}: ${reason}`));
const aliceSynchronizer = await createWsSynchronizer(
  createMergeableStore(),
  aliceWebSocket,
);
await aliceSynchronizer.startSync();

users.delete('alice');
clinicServer.getClientIds('clinic').forEach((clientId) => {
  const access = clinicServer.getClientAccess('clinic', clientId);
  if (access?.context.user == 'alice') {
    clinicServer.closeClient('clinic', clientId, 4001, 'Logged out');
  }
});
// ...
// -> '4001: Logged out'

await aliceSynchronizer.destroy();
await clinicServer.destroy();
```

From the moment a client is closed, nothing that it sends is used, even if it
never answers. A client that tries to connect again is authorized again, so
first make sure that it would be refused, as here. The WsServerDurableObject
class has the same two methods, and they still work once it has hibernated.
There is more in the Closing Clients section of the Using A Synchronizer guide.

## Using A Server's Data

The new getPersister method of the WsServer returns the Persister that it is
using for a path, and so also the MergeableStore that the path's clients
synchronize with. Use it to read or change their data on the server: when some
other request arrives, for example, or on a timer. Every client on the path is
sent the changes:

```js ignore
const shopServer = createWsServer(webSocketServer, createPersisterForPath);
// ...
shopServer.getPersister('petShop')?.getStore().setValue('open', false);
```

A path only has a Persister while it has clients, and so for any other path,
this is `undefined`.

The WsServerDurableObject class has the same method, though without the path Id
as its parameter. Use it in a method that a Worker calls, for example, or when
an alarm goes off:

```js ignore
export class ShopDurableObject extends WsServerDurableObject {
  // ...
  closeShop() {
    this.getPersister().getStore().setValue('open', false);
  }
}
```

Until now, a subclass had to keep hold of these itself, but could not do so in a
field: its createPersister method is called before its fields are initialized,
which then discards them.

## Svelte 5.60

The ui-svelte module, ui-svelte-dom module, and ui-svelte-inspector module now
require v5.60 or later of the `svelte` module, up from v5.57. Svelte 5.60 no
longer prepares the DOM for components compiled by an earlier version, so the
components that TinyBase compiles when it is built could fail to render with it,
unless something else in the app had already done so. They are now compiled
with Svelte 5.60, and so need it. No code of your own needs to change.

## Reliability And Hardening

- Deleting a Metric now tells its listeners that its value has gone, and
  deleting a Relationship now tells the listeners of each remote Row Id, set of
  local Row Ids, and linked list that it had. Until now, neither called them,
  though deleting an Index did.
- An Index, Metric, Relationship, or query that is defined during a transaction
  now catches up with the Store once the transaction has finished. Until now,
  it kept what it saw when it was defined, even if the rest of the transaction
  then undid it - by changing it back, by being rolled back, or by throwing.
- Going backward or forward through checkpoints during a transaction no longer
  records the move as a new change to the Store. Any other change made in the
  same transaction is still recorded, after the checkpoint moved to.
- A CheckpointIdsListener is now called once a transaction has finished, and
  only if the checkpoint Ids are then different. Until now, a transaction that
  undid the changes pending since the last checkpoint while making another
  called it twice, for Ids that had changed only for a moment.
- A Persister that loads content into a MergeableStore that already has some
  now merges the two, rather than replacing what the MergeableStore had. So a
  change made while loading, or any other that is newer than what was
  persisted, is kept. Likewise, data that the `createPersisterForPath` function
  of the createWsServer function adds to a server's MergeableStore is now
  merged with what is persisted, rather than overwritten.
- A LocalPersister or SessionPersister whose saved data is deleted elsewhere,
  by another tab removing its key or clearing the storage, now starts again
  from nothing, or from the initial content that its startAutoLoad method was
  given, and then loads anything saved since. Until now, it kept what was
  deleted, and its next save brought it back. A Store was usually replaced by
  what the other tab then saved, but a MergeableStore, which now merges it,
  would have undone a reset made in any other tab. So a tab that deletes what
  was saved and at once saves its own replaces what the others have.
- A MergeableStore that merges newer stamps now reports them as changes, even
  if its content stays the same. That is so when a Cell or Value is set to what
  it already was, or when one that was never there is deleted. Until now, a
  Persister did not save these stamps automatically. Once reloaded, an older
  change could then replace a newer one, or bring back something deleted, until
  a MergeableStore that still had the newer stamp synchronized again. Nor were
  they passed on between the Synchronizers of one MergeableStore.
- A WsServerDurableObject no longer lets a client whose WebSocket is closing
  stop changes from reaching other clients. It closes the WebSocket of a client
  that sends something invalid, as may a subclass, but that stays listed until
  the client answers, which it may never do. Until now, sending to it threw an
  error, so clients listed after it missed the change. It is now sent nothing,
  and nothing more that it sends is used. If sending to a client fails in any
  other way, the error now goes to the onIgnoredError method, and the others are
  still sent the change. A WsServer, which already sent nothing to a client that
  it was closing, now also uses nothing more that the client sends.
- A WsServerDurableObject now uses the message that wakes it from hibernation.
  Until now, if that message was a change to the data, its MergeableStore
  ignored it, and had to ask the client for it again. So if the client had
  disconnected straight after making its change, the server did not have it,
  nor save it, until that client next connected.
- A WsServerDurableObject now refuses a client whose Id is the same as its
  path's. A client chooses its own Id, and the Workers runtime does not keep the
  same tag twice for a WebSocket. So until now, the path could be lost: if that
  was the only client, the getPathId method, and the path passed to the
  canWriteCell method and canWriteValue method, were empty. A client is also no
  longer mistaken for another whose path is the same as its Id, which could
  happen when requests with several paths are sent to one Durable Object.
- A LocalPersister or SessionPersister that loads from a key that nothing has
  been saved to now finds nothing there, and so uses any initial content it is
  given, without reporting an error. Until now, it read the missing key as
  `null`, and passed error code 1 to its `onIgnoredError` handler before using
  the initial content anyway. So an app that treated any such error as a failed
  load did so for every first-time visitor. A database Persister in JSON mode,
  and the SupabasePersister, did the same when nothing had been saved yet.
- An IndexedDbPersister that loads from a database that nothing has been saved
  to now finds nothing there, without reporting an error. Until now, since only
  saving creates the object stores that it reads, it passed a `NotFoundError`
  to its `onIgnoredError` handler. It also failed to start loading
  automatically from such a database, and so never heard of what was saved
  there later, by another tab for example. A MergeableStore loading from a
  database that was created before the IndexedDbPersister could persist one
  had the same error.

---

# v10.1

## Authorizing Synchronization

A WsServer can now decide which clients may use a path, and what each of them
may write - which, until now, was left to whatever sat in front of it. Pass an
options object to the createWsServer function with an `authorize` function, and
optionally `canWriteCell` and `canWriteValue` functions:

```js
const getRole = (request) =>
  new URL(request.url, 'http://localhost').searchParams.get('role');

const shopServer = createWsServer(new WebSocketServer({port: 8053}), {
  authorize: (pathId, request) =>
    getRole(request) == 'staff' || getRole(request) == 'customer'
      ? {context: {role: getRole(request)}}
      : undefined,
  canWriteCell: (pathId, tableId, rowId, cellId, cell, {role}) =>
    role == 'staff' || tableId == 'orders',
});

const staffStore = createMergeableStore();
staffStore.setCell('pets', 'fido', 'price', 5);
const staffSynchronizer = await createWsSynchronizer(
  staffStore,
  new WebSocket('ws://localhost:8053/petShop?role=staff'),
);
await staffSynchronizer.startSync();

const customerStore = createMergeableStore();
const customerSynchronizer = await createWsSynchronizer(
  customerStore,
  new WebSocket('ws://localhost:8053/petShop?role=customer'),
);
await customerSynchronizer.startSync();

customerStore.setCell('orders', 'order1', 'pet', 'fido');
customerStore.setCell('pets', 'fido', 'price', 1);
// ...

console.log(customerStore.getTables());
// -> {pets: {fido: {price: 5}}, orders: {order1: {pet: 'fido'}}}

await customerSynchronizer.destroy();
await staffSynchronizer.destroy();
await shopServer.destroy();
```

The `authorize` function receives the request that opened the client's
WebSocket, and returns a ClientAccess object - which can make the client
read-only, and carry a context for the other two functions - or `undefined` to
refuse it. A change that a client may not make is neither merged nor passed on,
and if it was newer than the server's own data, the server brings that client
back into line rather than letting it silently drift. The WsServerDurableObject
class has the same features, as `authorize`, `canWriteCell`, and
`canWriteValue` methods to override.

Once a server authorizes its clients, each path's MergeableStore becomes the
only peer they synchronize with, since clients can no longer be trusted to
answer each other directly. Clients themselves need no changes. There is more
in the Authorizing Clients section of the Using A Synchronizer guide.

## Cheaper Synchronization

Synchronization now sends much less data. Compared with v10.0, over the
WebSocket server, in the scenarios that TinyBase now measures in its tests:

- A client reconnecting to a 10,000-Row Table that has one changed Row
  exchanges about 8kB rather than about 620kB. Peers now compare a large
  Table's Rows in buckets before comparing them one by one, and so only the
  buckets that differ are examined.
- The first client on a path is served straight away, rather than waiting up to
  a whole request timeout (a second, by default) for the server's MergeableStore
  to hear back from it.
- A synchronizer that is asked to fetch the same changes from a peer it is
  already fetching from now shares that work, which, for example, halves the
  traffic when the first client joins a path.
- In a room of 20 clients, a server that authorizes its clients handles a new
  client with 6 messages rather than 82, since the other clients no longer
  answer it too.

Newer peers only use the new bucket messages with each other, so older clients
and servers keep working as before.

## Reliability And Hardening

- A MergeableStore now keeps the content that its Persister saved while the
  device's clock was ahead, once that clock has been put back. Until now, it
  refused the whole of that content when it next loaded it, and then saved over
  it. A Persister or Synchronizer also now reports any mergeable content or
  changes that its MergeableStore refuses, with the new error code 18, through
  its `onIgnoredError` handler. That is how to learn of a peer whose clock is
  more than five minutes ahead.
- A MergeableStore now applies the changes that it is sent from elsewhere,
  leaving out only those stamped too far ahead of its clock, where until now
  one such stamp refused them all. How far ahead is too far can be chosen with
  the new third parameter of the createMergeableStore function, which defaults
  to 300 seconds and can be `Infinity`. The getHlcFunctions function takes the
  same parameter.
- The largest message that a WebSocket synchronizes, and the most that it lets
  wait to be sent, can now be chosen, where it was fixed at 16 MiB. Set the
  `maxBufferSize` option of the createWsServer function, and the new last
  parameter of the createWsSynchronizer function, to synchronize a path whose
  content is too large to send to a new client in one message.
- Peers now converge after any of them come back online. A peer that loads
  takes what it lacks from whichever peer answers first, which may itself be
  behind. So a peer that is sent another's hashes and finds that it has
  changes the other lacks now tells it, once, so that it takes them too. Older
  peers understand this, though they do not do it themselves.
- A Persister or Synchronizer that is asked to load while it is saving now
  loads once the saving has finished, where until now it did not load at all.
  This is what the guides tell a client to do when its WebSocket reconnects.
- A WsServer that authorizes its clients now only passes on the changes that
  are newer than its own data. Until now, it could pass on an older value that
  it had not taken itself, which a client it had corrected would take.
- A WsSynchronizer for a single MergeableStore now goes on receiving changes
  after its WebSocket reconnects in place, as a ReconnectingWebSocket does.
  Since v10.0, it stopped listening to the WebSocket when it first closed, so
  a client went on sending its own changes but never heard of anyone else's.
- A Persister or Synchronizer that is saving automatically now saves a change
  that is made while it is loading, once it has loaded. Until now, that change
  was not saved until the next one was made, and so a Synchronizer could leave
  it unsent.
- A Persister or Synchronizer now runs a load or save that is asked of it just
  as another finishes. Until now, it could be left waiting, with its promise
  unresolved, until the next one was asked for.
- A MergeableStore now hashes an object or array Cell or Value in the same way
  whether it arrives through a Synchronizer or through the
  applyMergeableChanges method or merge method. Until now, two MergeableStore
  objects with the same content could have different hashes, and so would go
  on comparing it whenever they synchronized.
- A WsServer that authorizes its clients now changes nothing, on the server or
  for other clients, when it refuses a change: the client that made it is alone
  in being sent the server's version. It also refuses a client whose Id is
  unusable or already in use on its path, and bounds what one WebSocket can
  hold or have awaiting authorization.
- A transaction that is rolled back now restores the object and array Cells and
  Values that it changed or deleted.
- An average, as a Metric or in a query group, is no longer lost when working
  it out overflows but the average itself would not.
- Indexes now sort a Row again when it loses its sort key, forget the sort keys
  of a previous definition, keep a Slice in place when it empties and refills in
  one transaction, and only tell listeners of tied Rows that have moved.
- Relationships now give every listener current linked lists, only tell
  listeners of the linked lists that have changed, and forget their remote
  Tables when destroyed.
- Queries now undo a join that was made through another, once that one finds
  no Row. They pass the intermediate Row Id to the function of such a join, as
  documented, keep the result Rows of other groups when one group stops and
  starts meeting a `having` condition, and remove a group's aggregate when it
  is no longer a valid Cell. Result Cells also now keep the order in which they
  were selected, however their Rows arrived.
- Checkpoints now have consistent Ids whenever a listener is called, tell
  listeners of the checkpoints that the setSize method forgets, and clear a
  label that the setCheckpoint method is given as `undefined`.
- Deleting an Index, Metric, or Relationship that does not exist no longer
  tells the listeners to their Ids.
- The MsSqlPersister now reports the SQL that it runs inside a transaction to
  its `onSqlCommand` callback, as the other database Persisters do, along with
  the beginning and end of the transaction itself.

## Postgres.js v4 And Effect v4

The persister-postgres module now requires v4 or later of the `postgres`
module, up from v3. Update that dependency when you upgrade. No TinyBase code of
your own needs to change, but Postgres.js v4 changes some of its own APIs: it
removes `sql.array()`, for example, and leaves the type of each parameter to the
server unless you set its `infer: true` option. So check any code of your own
that uses the `sql` object directly.

The schematizer-effect module now requires v4 or later of the `effect` module,
up from v3. Effect v4 reshapes its Schema module, so a schema written for v3 may
need to change: `Schema.Union` now takes an array of members, for example, and
several literals are now declared with `Schema.Literals`. The
createEffectSchematizer function itself is unchanged. With v4, a field with
checks, such as `Schema.String.check(Schema.isMinLength(1))`, or with a
transformation, such as `Schema.NumberFromString`, now converts to its
underlying type, where with v3 it was left out.

---

# v10.0

## A Relational Database In The Browser, With TinyJoin

The new persister-tinyjoin module provides the TinyJoinPersister, which saves and
loads a Store to and from a [TinyJoin](https://tinyjoin.org) database - a tiny,
worker-first relational database that runs entirely in the browser:

```js ignore
import {createStore} from 'tinybase';
import {createTinyJoinPersister} from 'tinybase/persisters/persister-tinyjoin';
import {create} from 'tinyjoin';

const tinyJoin = await create('opfs://my-app');
const store = createStore().setTables({pets: {fido: {species: 'dog'}}});
const persister = createTinyJoinPersister(store, tinyJoin, 'my_tinybase');

await persister.save();
console.log((await tinyJoin.query('SELECT * FROM my_tinybase')).rows);
// -> [{_id: '_', store: '[{"pets":{"fido":{"species":"dog"}}},{}]'}]

await persister.destroy();
await tinyJoin.close();
```

Like the other database Persisters, it supports both the JSON and tabular modes,
and it follows TinyJoin's own table subscriptions rather than polling for
changes. TinyJoin's SQL dialect is deliberately bounded, so read the
createTinyJoinPersister function for the two boundaries worth knowing about.

## SQL Server and Azure SQL, via `mssql`

The new persister-mssql module provides the MsSqlPersister, which binds to a
SQL Server database with the
[`mssql`](https://github.com/tediousjs/node-mssql) module. Since Azure SQL
Database and Azure SQL Managed Instance speak the same protocol, the same
Persister works against all three:

```js server
import {connect} from 'mssql';
import {createStore} from 'tinybase';
import {createMsSqlPersister} from 'tinybase/persisters/persister-mssql';

const msSqlPool = await connect('Server=localhost,1433;Database=tinybase');
const msSqlStore = createStore().setTables({pets: {fido: {species: 'dog'}}});
const msSqlPersister = await createMsSqlPersister(
  msSqlStore,
  msSqlPool,
  'my_tinybase',
);

await msSqlPersister.save();
console.log(
  (await msSqlPool.request().query('SELECT * FROM my_tinybase;')).recordset,
);
// -> [{_id: '_', store: '[{"pets":{"fido":{"species":"dog"}}},{}]'}]

await msSqlPersister.destroy();
await msSqlPool.request().query('DROP TABLE IF EXISTS my_tinybase;');
await msSqlPool.close();
```

The Persister takes a connection pool that you have already configured, so it
stays out of the way of how you authenticate. That matters most on Azure, where
Microsoft recommends passwordless access for hosted applications: build the
pool with an `azure-active-directory-default` authentication type and the
Persister needs to know nothing about it.

This release supports the JSON serialization mode, for both a Store and a
MergeableStore. Tabular mapping may follow.

Automatic loading works differently here than it does for PostgreSQL. There is
no equivalent of LISTEN and NOTIFY that is available on every flavor of SQL
Server, so the Persister adds a `rowversion` column to its table and polls it.
SQL Server maintains that column itself on every insert and update, so changes
made by other writers are still picked up, without needing Service Broker,
Change Tracking, or triggers.

A huge thank you to Peter Skoglund
([@nltgpeterskoglund](https://github.com/nltgpeterskoglund)) for building all
of this - the Persister, the T-SQL dialect handling, the polling, and its
tests.

## libSQL, With Pooled Connections

The LibSqlPersister now expects v0.18 of the `@libsql/client` module, which
changed the way a local database is opened. A client now keeps a pool of
connections rather than a single one, and every command borrows a connection for
its duration and returns it afterwards - rolling back any transaction still open
on it.

A `BEGIN` statement issued on its own therefore no longer survives the command
that sent it, and so the Persister now runs each write as a transaction session
for local file and in-memory databases, just as it always has for remote ones.
It previously avoided them, because a session used to open a second connection -
and, for an in-memory database, that meant a second and empty database. In v0.18
such a client has a single connection, so that is no longer a concern.

Your own code does not need to change, but your `@libsql/client` dependency
should be v0.18 or later.

## A Fuller Agent Skill

The official `build-with-tinybase` agent skill now ships inside the npm package,
at `node_modules/tinybase/skills/build-with-tinybase/`, so a coding agent can
read it locally without fetching it from the web. It remains published at
https://tinybase.org/skills/build-with-tinybase/SKILL.md.

It also gained three reference files aimed at the mistakes agents actually make:
the import subpath and MergeableStore capability of every Persister,
Synchronizer and Schematizer; the lifecycle rules for Persisters and
Synchronizers, including WebSocket paths versus channel Ids; and a complete
Cloudflare Durable Object recipe covering the Wrangler bindings and migration
tag, server-side persistence, and authentication.

The repository is now a Claude Code plugin marketplace, so the skill can be
installed directly:

```sh
/plugin marketplace add tinyplex/tinybase
/plugin install tinybase@tinybase
```

## A Site You Can Navigate Without A Mouse

The documentation site is now keyboard-navigable throughout. Every page starts
with a 'Skip to content' link that becomes visible once focused, the navigation
and main content are marked up as labelled landmarks, and focus is now visibly
styled wherever it lands.

The color theme toggle cycles automatic, dark, and light as before, but it now
announces which mode is active and which one activating it will select, so it
is usable from a screen reader rather than by its icon alone.

## Breaking Changes in v10.0

There are four, and each affects a single Persister. Three are removals, two
of which v9.7 said were coming.

### The CR-SQLite Persister Has Been Removed

The persister-cr-sqlite-wasm module has been removed. Unlike the two below, it
was not deprecated in v9.7, so this one arrives without notice. The
[cr-sqlite](https://github.com/vlcn-io/cr-sqlite) project it bound to has not
had a release since 2024.

It was the odd one out among the Persisters in any case, since it could only
ever save a Store and not a MergeableStore, so it could not back a synchronized
setup. If you want CRDT-backed sync, TinyBase's own MergeableStore does it
natively - see the Using A MergeableStore guide - and the YjsPersister and
AutomergePersister remain for the two other external CRDT libraries. For SQLite
in a browser, the SqliteWasmPersister and the TinyJoinPersister are both
actively supported.

The `@vlcn.io/crsqlite-wasm` package is no longer an optional peer dependency
of TinyBase, so you can drop it from your project when you upgrade.

### The `sqlite3` Persister Has Been Removed

The persister-sqlite3 module has been removed. The `sqlite3` module that it
bound to is no longer maintained - its own v6 release marks the repository as
such - and SQLite now ships inside Node.js.

The SqliteNodePersister replaces it directly, and the move is close to a rename:

```js ignore
// Before
import {Database} from 'sqlite3';
import {createSqlite3Persister} from 'tinybase/persisters/persister-sqlite3';

const persister = createSqlite3Persister(
  store,
  new Database(':memory:'),
  'my_tinybase',
);
```

```js ignore
// After
import {DatabaseSync} from 'node:sqlite';
import {createSqliteNodePersister} from 'tinybase/persisters/persister-sqlite-node';

const persister = createSqliteNodePersister(
  store,
  new DatabaseSync(':memory:'),
  'my_tinybase',
);
```

Both modes and MergeableStore support carry over unchanged. The one behavioral
difference is automatic loading: `sqlite3` reported changes as they happened,
whereas `node:sqlite` does not signal them, so the SqliteNodePersister polls
instead. If you need Node.js versions that predate the built-in `node:sqlite`
module, reach for the BetterSqlite3Persister, which polls in the same way.

The `sqlite3` package is no longer an optional peer dependency of TinyBase, so
you can drop it from your project when you upgrade.

### The ElectricSQL Persister Has Been Removed

The persister-electric-sql module has been removed, as the v9.7 deprecation
said it would be. The `electric-sql` module that it bound to was deprecated by
its authors, has not been published since 2024, and has been superseded by a
rebuilt sync engine with a different architecture that does not map onto the
Persister interface.

If you are working with PostgreSQL, the PgPersister, PostgresPersister and
PglitePersister are all actively supported, and the last of those runs in a
browser. The `electric-sql` package is no longer an optional peer dependency of
TinyBase, so you can drop it - and its own `wa-sqlite` requirement - from your
project when you upgrade.

### libSQL Client v0.18

The persister-libsql module now requires v0.18 or later of the `@libsql/client`
module, up from v0.17. Update that dependency when you upgrade. The 'libSQL,
With Pooled Connections' section above describes what changed and why, and no
TinyBase code of your own needs to change.

### Everything Else

Nothing else has been removed or renamed, and no existing signature has
changed. Setting the three removed Persisters aside, the TinyBase API surface
in v10.0 is v9.7 plus the TinyJoinPersister and the MsSqlPersister.

---

# v9.7

## SQLite, via `node:sqlite`

The new persister-sqlite-node module provides the SqliteNodePersister, which
binds to a local SQLite database with the
[`node:sqlite`](https://nodejs.org/api/sqlite.html) module built into Node.js:

```js
import {DatabaseSync} from 'node:sqlite';
import {createSqliteNodePersister} from 'tinybase/persisters/persister-sqlite-node';

const nodeDb = new DatabaseSync(':memory:');
const nodeStore = createStore().setTables({pets: {fido: {species: 'dog'}}});
const nodePersister = createSqliteNodePersister(
  nodeStore,
  nodeDb,
  'my_tinybase',
);

await nodePersister.save();
console.log(nodeDb.prepare('SELECT * FROM my_tinybase;').all());
// -> [{_id: '_', store: '[{"pets":{"fido":{"species":"dog"}}},{}]'}]

await nodePersister.destroy();
nodeDb.close();
```

Alone amongst the SQLite Persisters, this one needs no third-party dependency at
all, since the module ships with Node.js itself. Both JSON and tabular modes are
supported, as is persisting a MergeableStore in JSON mode.

Since `node:sqlite` does not signal when the database changes, automatic loading
polls, just as it does for the BetterSqlite3Persister. And note that the module
is still marked as experimental in Node.js, so its API may change.

## Deprecations Ahead Of v10.0

Two Persisters are deprecated as of this release, and will be removed in v10.0.
Both still work exactly as before, but your editor will now show them struck
through, and it is worth planning the move.

The persister-sqlite3 module is the first. The `sqlite3` module that it binds to
is no longer maintained - its own v6 release marks the repository as such - and
SQLite is now built into Node.js, so the SqliteNodePersister described above
replaces it directly. If you need to support versions of Node.js that predate
the built-in `node:sqlite` module, the BetterSqlite3Persister is the one to
reach for instead.

The persister-electric-sql module is the second. The `electric-sql` module that
it binds to was deprecated by its authors, has not been published since 2024,
and has been superseded by a rebuilt sync engine with a different architecture
that does not map onto the Persister interface. If you are working with
PostgreSQL, the PgPersister, PostgresPersister and PglitePersister are all
actively supported.

---

# v9.6

## In Summary

- [A new Persister for `pg`](#postgresql-via-pg), the standard PostgreSQL driver
  for Node.js - and the hosted services, like Neon, compatible with it.
- [A new Persister for Supabase](#supabase), which uses its REST API and
  Realtime rather than a database connection.
- [A new Persister for `better-sqlite3`](#sqlite-via-better-sqlite3), the
  popular synchronous SQLite module for Node.js.
- [A new Persister for Capacitor](#sqlite-in-capacitor)'s SQLite plugin, for
  local databases in native iOS and Android apps.
- [MergeableStore support for IndexedDB](#mergeablestore-support-for-indexeddb),
  closing a gap amongst the browser Persisters.
- [SQL built the way each database wants it](#sql-placeholders), which fixes the
  PowerSyncPersister with PowerSync's Node SDK.

And more!

## PostgreSQL, via `pg`

The new persister-pg module provides the PgPersister, which binds to PostgreSQL
databases with the [`pg`](https://github.com/brianc/node-postgres) module - the
de facto standard PostgreSQL driver for Node.js.

It joins the existing PostgresPersister and PglitePersister, and is the one to
reach for with hosted services that offer a `pg`-compatible driver.
[Neon](https://neon.com/), for example, has a serverless driver whose `Pool` and
`Client` objects can be passed straight to the createPgPersister function, so
you can persist a Store from an edge runtime that cannot open a TCP connection.

```js server
import {Pool} from 'pg';
import {createPgPersister} from 'tinybase/persisters/persister-pg';

const nodePgPool = new Pool({
  connectionString: 'postgres://localhost:5432/tinybase',
});
const nodePgStore = createStore().setTables({pets: {fido: {species: 'dog'}}});
const nodePgPersister = await createPgPersister(
  nodePgStore,
  nodePgPool,
  'my_tinybase',
);

await nodePgPersister.save();
console.log((await nodePgPool.query('SELECT * FROM my_tinybase;')).rows);
// -> [{_id: '_', store: '[{"pets":{"fido":{"species":"dog"}}},{}]'}]

await nodePgPool.query('UPDATE my_tinybase SET store = $1 WHERE _id = $2;', [
  '[{"pets":{"felix":{"species":"cat"}}},{}]',
  '_',
]);
await nodePgPersister.load();
console.log(nodePgStore.getTables());
// -> {pets: {felix: {species: 'cat'}}}

await nodePgPersister.destroy();
await nodePgPool.query('DROP TABLE my_tinybase;');
await nodePgPool.end();
```

Both JSON and tabular modes are supported, as is reactive auto-loading, and a
MergeableStore can be persisted in JSON mode. There's more information in the
documentation for the new persister-pg module.

## Supabase

Also new is the persister-supabase module, which provides the SupabasePersister
(as requested in issue [#204](https://github.com/tinyplex/tinybase/issues/204)).
Pass the createSupabasePersister function the client you get back from
Supabase's `createClient` function, and your Store is persisted to a table in
your project:

```js ignore
import {createClient} from '@supabase/supabase-js';
import {createStore} from 'tinybase';
import {createSupabasePersister} from 'tinybase/persisters/persister-supabase';

const supabase = createClient('https://my-project.supabase.co', 'anon-key');
const store = createStore().setTables({pets: {fido: {species: 'dog'}}});
const persister = createSupabasePersister(store, supabase, 'my_tinybase');

await persister.save();
await persister.startAutoLoad();
```

Unlike the other PostgreSQL Persisters, this one goes through Supabase's REST
API rather than connecting to the database. So it runs in a browser or edge
runtime, your row-level security policies apply to what it reads and writes, and
the startAutoLoad method hears about other clients' changes over Supabase
Realtime instead of polling. In return, only the JSON serialization mode is
available, since the REST API cannot run the arbitrary SQL that tabular mapping
needs.

It also issues no DDL at all, unlike its siblings. Where they create tables, add
and drop columns as Cells come and go, and install their own change-notification
triggers, this one touches nothing but a single row. You create the table and
its policies yourself and they stay exactly as you left them, and the
persister-supabase module documentation has the SQL to do it.

## SQLite, via `better-sqlite3`

The new persister-better-sqlite3 module provides the BetterSqlite3Persister,
which binds to a local SQLite database with the popular synchronous
[`better-sqlite3`](https://github.com/WiseLibs/better-sqlite3) module:

```js
import Database from 'better-sqlite3';
import {createBetterSqlite3Persister} from 'tinybase/persisters/persister-better-sqlite3';

const betterDb = new Database(':memory:');
const betterStore = createStore().setTables({pets: {fido: {species: 'dog'}}});
const betterPersister = createBetterSqlite3Persister(
  betterStore,
  betterDb,
  'my_tinybase',
);

await betterPersister.save();
console.log(betterDb.prepare('SELECT * FROM my_tinybase;').all());
// -> [{_id: '_', store: '[{"pets":{"fido":{"species":"dog"}}},{}]'}]

await betterPersister.destroy();
betterDb.close();
```

Since `better-sqlite3` does not signal when the database changes underneath it,
automatic loading polls. There's more information in the documentation for the
new persister-better-sqlite3 module.

## SQLite In Capacitor

The new persister-capacitor-sqlite module provides the CapacitorSqlitePersister,
which binds to a SQLite database in a Capacitor app via the
[`@capacitor-community/sqlite`](https://github.com/capacitor-community/sqlite)
plugin (as requested in issue
[#219](https://github.com/tinyplex/tinybase/issues/219)). Both JSON and tabular
modes work, as does persisting a MergeableStore in JSON mode.

```js ignore
import {CapacitorSQLite, SQLiteConnection} from '@capacitor-community/sqlite';
import {createStore} from 'tinybase';
import {createCapacitorSqlitePersister} from 'tinybase/persisters/persister-capacitor-sqlite';

const sqlite = new SQLiteConnection(CapacitorSQLite);
const db = await sqlite.createConnection(
  'my.db',
  false,
  'no-encryption',
  1,
  false,
);
await db.open();

const store = createStore().setTables({pets: {fido: {species: 'dog'}}});
const persister = createCapacitorSqlitePersister(store, db, 'my_tinybase');
await persister.save();
```

Note that this module's tests run against a mocked plugin, since it needs a
native iOS or Android runtime that a Node test suite cannot provide. Its SQL
behavior is shared with the other SQLite Persisters and well covered by them,
but the binding to the plugin itself is not exercised on a device, so please
report anything that behaves differently in a real app.

## MergeableStore Support For IndexedDB

The IndexedDbPersister can now persist a MergeableStore, closing a gap that had
made IndexedDB the odd one out amongst the browser Persisters (as requested in
issue [#203](https://github.com/tinyplex/tinybase/issues/203)). The
SessionPersister, LocalPersister and OpfsPersister could all already do this;
now the browser's most capable storage can too.

```js ignore
import {createMergeableStore} from 'tinybase';
import {createIndexedDbPersister} from 'tinybase/persisters/persister-indexed-db';

const store = createMergeableStore().setTables({
  pets: {fido: {species: 'dog'}},
});
const persister = createIndexedDbPersister(store, 'petStore');

await persister.save();
```

A regular Store continues to use the 't' and 'v' object stores exactly as
before, and a MergeableStore uses a new one called 'm', so databases written by
previous versions are upgraded in place with their content intact.

## SQL Placeholders

TinyBase used to generate PostgreSQL's numbered `$1` placeholders for every
database, and then rewrite them for the SQLite Persisters that objected. SQL is
now built with the placeholder style each database family actually wants, so the
stricter drivers work without anyone having to patch statements after the fact.
That is what makes the new BetterSqlite3Persister possible at all; it also means
the DurableObjectSqlStoragePersister no longer needs the workaround it carried,
and that the PowerSyncPersister now works with PowerSync's Node SDK, which it
previously did not.

---

# v9.5

## Schema Enums

CellSchema and ValueSchema can now use an `enum` property instead of `type` to
allow only specific primitive values (as requested in issue
[#38](https://github.com/tinyplex/tinybase/issues/38)). Enums must be non-empty,
can mix strings, finite numbers, and booleans, and continue to use `allowNull`
when `null` is also valid.

```js
const enumStore = createStore().setValuesSchema({
  status: {enum: ['available', 'adopted'], default: 'available'},
  rating: {enum: ['good', 5, true], allowNull: true},
});

enumStore.setValues({status: 'adopted', rating: true});
enumStore.setValue('status', 'missing');
console.log(enumStore.getValues());
// -> {status: 'available', rating: true}
```

Each schema entry must use exactly one of `type` or `enum`. Defaults are used
only when they are enum members, or are `null` when null is allowed. The
schema-aware Store APIs infer exact unions from enum members, and the Zod,
Valibot, ArkType, Effect Schema, TypeBox, and Yup schematizers now preserve
supported primitive enum and literal constraints in the schemas they produce.

## Schema Type Unions

CellSchema and ValueSchema can now accept a non-empty array in the `type`
property to list one or more allowed broad types (as requested in issue
[#223](https://github.com/tinyplex/tinybase/issues/223)):

```js
const unionStore = createStore().setValuesSchema({
  reference: {type: ['string', 'number'], default: 'unknown'},
  response: {type: ['boolean', 'object'], allowNull: true},
});

unionStore.setValues({reference: 42, response: {accepted: true}});
unionStore.setValue('reference', false);
console.log(unionStore.getValues());
// -> {reference: 'unknown', response: {accepted: true}}
```

A type array can contain `string`, `number`, `boolean`, `object`, and `array`.
Multiple type names form a union, and repeated names have no additional effect.
`null` continues to be represented by `allowNull: true`, and defaults are used
only when they match one of the listed types. Each schema entry still uses
exactly one of `type` or `enum`: a type array allows every value of its listed
types, while an enum allows only its listed values.

The schema-aware Store APIs infer the corresponding TypeScript unions. The
ArkType, Effect Schema, TypeBox, Valibot, and Zod schematizers also preserve
supported broad type unions, while continuing to preserve literal-only unions as
exact enums.

## Schema-Aware Type Fixes

This release also corrects a number of declarations on the `/with-schemas` type
surface. These are type-level fixes only, and require no changes to your runtime
code:

- The six schematizer factory functions were previously exported from their
  `/with-schemas` entry points as types rather than as values, so they could not
  actually be called from those entry points. They are now exported correctly,
  both individually and from the `tinybase/schematizers/with-schemas` module:
  the createArkTypeSchematizer function, createEffectSchematizer function,
  createTypeBoxSchematizer function, createValibotSchematizer function,
  createYupSchematizer function, and createZodSchematizer function.
- The `extraCellsBefore` and `extraCellsAfter` props were missing from the
  schema-aware declarations of the DOM table components, and are now available
  in the React, Solid, and Svelte packages.
- ResultCell was declared as `string | number | boolean | null`, and so did not
  admit the object and array Cells introduced in v8.0. It is now simply Cell,
  and the Aggregate, AggregateAdd, AggregateRemove, AggregateReplace, and Having
  types have been aligned to match.
- The `requestId` parameter of the Send and Receive types is now correctly
  IdOrNull rather than Id, matching what synchronizer implementations are
  actually passed.

---

# v9.4

## `selectAll`

Queries can now select every Cell present in a root or joined Row with the
`selectAll` keyword (as requested in issue
[#40](https://github.com/tinyplex/tinybase/issues/40)). Heterogeneous Rows are
supported directly: each result Row contains only its source Row's Cells, while
the result Table's Cell Ids are their reactive union.

Joined selections retain their Cell Ids by default, or can take a Cell Id prefix
or mapping callback. Selection clauses are applied in declaration order, and
source Cell Ids within a `selectAll` function call are processed lexically, so
collision behavior is deterministic.

```js
import {createQueries} from 'tinybase';

const selectAllStore = createStore().setTable('pets', {
  fido: {species: 'dog', color: 'brown'},
  felix: {species: 'cat', indoor: true},
});
const selectAllQueries = createQueries(selectAllStore);

selectAllQueries.setQueryDefinition('allPets', 'pets', ({selectAll}) =>
  selectAll(),
);

console.log(selectAllQueries.getResultRow('allPets', 'fido'));
// -> {color: 'brown', species: 'dog'}
console.log(selectAllQueries.getResultRow('allPets', 'felix'));
// -> {indoor: true, species: 'cat'}
```

Ungrouped queries iterate only the Cells present in each matched Row. Grouped
queries discover columns from the table-wide Cell Id union, but materialize each
Row in the same deterministic order before aggregation. They rebuild when that
union changes; selected Cells that are not aggregated remain grouping
dimensions.

## Reliability And Hardening

- Multiplexed WebSockets accept at most 100 active channels, with channel Ids
  limited to 1,024 UTF-8 bytes. Client creation rejects local overflow without
  closing the shared socket; servers also bound pending channel setup and
  teardown. Fragment and startup-buffer limits are shared across the physical
  socket, abandoned fragments and in-flight subscriptions are cleaned up, and
  teardown waits for every channel even if one fails.
- `startAutoPersisting` rolls back both partially started halves if the second
  half fails, without replacing the original error or stopping a newer
  concurrent start.
- Fragmented Durable Object SQL storage now encodes unsafe and uppercase
  prefixes collision-free. Previous ambiguous table names are not adopted
  automatically and must be migrated explicitly.
- PostgreSQL tabular persistence keeps distinct INSERT, DELETE, and UPDATE
  notification triggers even when table names exceed PostgreSQL's identifier
  limit.
- Release validation now uses clean installs, runs the full unit and executable
  documentation suite with PostgreSQL in CI, and tests the final assembled
  distribution before publishing it.

---

# v9.3

TinyBase v9.3 lets multiple independently synchronized MergeableStores share one
WebSocket connection. It also includes broad reliability and hardening work
across core data, synchronization, persistence, UI integrations, packaging, and
performance.

## Multiple Stores Over One WebSocket

Multiple WebSocket Synchronizers can now share a single physical WebSocket
connection ([#177](https://github.com/tinyplex/tinybase/issues/177)). This is
useful when an application has several independently synchronized MergeableStore
instances but needs to limit its connection count.

Create the WebSocket with the `tinybase` subprotocol and provide a channel Id as
the third argument to each createWsSynchronizer call:

```js
const multistoreServer = createWsServer(new WebSocketServer({port: 8052}));
const multistoreWebSocket = new WebSocket(
  'ws://localhost:8052/petShop',
  'tinybase',
);
const petsSynchronizer = await createWsSynchronizer(
  createMergeableStore(),
  multistoreWebSocket,
  'pets',
);
const employeesSynchronizer = await createWsSynchronizer(
  createMergeableStore(),
  multistoreWebSocket,
  'employees',
);

console.log(petsSynchronizer.getWebSocket() == multistoreWebSocket);
// -> true
console.log(employeesSynchronizer.getWebSocket() == multistoreWebSocket);
// -> true

await petsSynchronizer.destroy();
console.log(multistoreWebSocket.readyState == WebSocket.OPEN);
// -> true

await employeesSynchronizer.destroy();
await multistoreServer.destroy();
```

Each channel extends the base URL path, so the example uses the logical paths
`petShop/pets` and `petShop/employees`. Legacy clients can connect directly to
those full paths, while omitting the channel Id retains the existing signature
and wire protocol. Multiplexing is supported by WsServer and WsServerSimple;
WsServerDurableObject continues to use one URL path and Durable Object per
WebSocket.

Channel Ids are not an authorization boundary: a client accepted on a base path
can subscribe to any valid descendant channel. Authenticate and isolate
untrusted clients by base path, and do not treat client Ids derived from
`Sec-WebSocket-Key` as authenticated identities.

## Reliability And Hardening

### Breaking-ish Changes

- Errors use compact numeric codes.
- Failed transactions now rollback.
- Certain previously accepted/reserved or unserializable values are rejected.
- Client-only Solid and Svelte exports now correctly fail server resolution.
- Solid's UndoOrRedoInformation changed from values to accessors.
- Over-eager runtime exports disappeared from the Svelte package.

The full explanations for these and many other changes are below:

### Core Data And APIs

- Arbitrary Ids such as `__proto__`, `constructor`, and `toString` are now safe
  throughout Store, MergeableStore, synchronization, and persistence.
- Errors from transaction actions and pre-commit callbacks now roll back
  content, schemas, MergeableStore stamps and hashes, and temporary state across
  Store, MergeableStore, and Checkpoints; nested failures roll back the shared
  outer transaction, while post-commit listener failures no longer strand the
  Store.
- Query definitions are staged before commit, and new Index, Metric, Query, and
  Relationship definitions are discarded if their Ids listener throws.
- Deleting a Query definition now releases cached pre- and result Stores once
  nothing still references them.
- MergeableStore now atomically rejects HLCs that are not exactly 16 characters
  or are over five minutes in the future, carries overflowing 24-bit counters
  into wall-clock time, and verifies local stamps without mutating rejected
  caller payloads.
- String Cells, Values, and schema defaults using TinyBase's reserved leading
  `U+FFFD` or exact `U+FFFC` encodings are rejected, while invalid or
  schema-incompatible persisted encodings are ignored safely.
- Object and array Cells and Values now have an explicit JSON-compatible content
  contract, reject unserializable data, and no longer modify caller-owned or
  frozen containers during bulk writes.
- Queries and Indexes now group, sort, and index equivalent object and array
  values consistently without stale results; direct rich Index keys remain
  distinct from custom-function arrays that select multiple Slices.
- TablesSchema and ValuesSchema objects are cloned before normalization, making
  frozen schemas reusable and preserving the previous schema after an invalid
  replacement; schema JSON getters also preserve object and array defaults.
- Middleware receives cloned object and array values in public JavaScript form,
  with callback results validated and encoded only at the Store boundary.
- Middleware and Checkpoints now clean up Store registrations safely, avoid
  duplicate listeners after recreation, and skip phantom checkpoints for
  structurally unchanged rich content.

### Synchronization

- WsServer and WsServerSimple now share multiplex negotiation, decoding,
  channel-lifecycle, and cleanup behavior, and retain safe error listeners for
  their lifetimes.
- Synchronizers reject pending requests on transport failure, remove built-in
  listeners when destroyed, and expose transport failures to custom register
  callbacks.
- BroadcastChannelSynchronizer validates message envelopes, while
  LocalSynchronizer snapshots scheduled recipients and cancels deliveries when
  destroyed.
- WebSocket fragments now split by UTF-8 byte size at code-point boundaries and
  use at most 1,000 fragments.
- Malformed WebSocket traffic reports error 14 and closes the offending peer
  with status `1007` before relay; complete messages and multiplex envelopes are
  limited to 16 MiB, with oversize input closing only its sender.
- Offline and startup queues, pending requests, incomplete fragments, and socket
  buffering are bounded; queued traffic expires or coalesces, while overload
  reports error 15, closes peers with status `1013` where appropriate, and stops
  accepting new requests when the pending map is full.
- Multiplexed channels keep independent timeout and error handling, clear failed
  subscriptions for retry, and settle immediately around closing or closed
  sockets; reconnect handshakes and queued replays cannot consume replacement
  connection state.
- WsServer setup, teardown, Persister retries, path resubscription, and
  destruction now clean up deterministically; subscriptions are acknowledged
  before persisted startup, destroy closes clients and awaits the
  WebSocketServer, and stale path cleanup cannot remove replacements.
- All path and client Id listeners still run when one throws, listener and
  ignored-error failures no longer strand server state, and WsServerSimple
  applies the same outbound safety checks as WsServer.
- WsServerDurableObject reports an empty path before its first connection,
  correctly types synchronous errors and asynchronous namespace responses, and
  lets subclasses observe malformed traffic.
- PartyKit now persists and broadcasts only authorized changes, leaves rooms
  uninitialized after fully rejected first writes, serializes writes, validates
  incoming content and stored keys, and accepts empty HTTP responses on the
  client.

### Persistence

- Remote Persisters preserve ETags until successful downloads, reject failed
  responses, serialize polling, and abort active polls when stopped or
  destroyed.
- Persister operations now await queued work; shared schedulers attribute errors
  to the correct owner and survive failures in ignored-error handlers.
- Repeated destruction shares one completion Promise, waits for active work,
  restores idle status despite cleanup failures, and releases shared scheduler
  state.
- Concurrent automatic lifecycle calls support falsey handles, retain only the
  latest registration, wait for setup and cleanup during stop or destroy, and
  stop both auto-load and auto-save even if one cleanup fails.
- Auto-load startup closes missed-change windows and preserves notification
  ordering; steady-state inline changes apply synchronously without redundant
  saves, while no-content notifications during a save coalesce into a trailing
  load.
- Database transaction failures roll back; remote libSQL uses one transaction
  session while local file clients retain their connection, and tabular
  Persisters replace every table-name placeholder, enforce collision-safe Row Id
  uniqueness, and reject configurations that cannot preserve merge metadata.
- PostgreSQL auto-load shares notification resources until the final owner stops
  and releases reserved clients after setup failure.
- SQLite auto-load establishes its baseline before use, defers update-hook work
  until the triggering write completes, drains pending work on stop, and allows
  asynchronous change-listener cleanup.
- IndexedDB waits for transaction completion, reports aborts and blocked opens,
  uses read-only loads, and serializes and drains changed-content polling.
- Durable Object KV persistence batches limit-safe writes transactionally and
  ignores unrelated or malformed keys; Durable Object SQL preserves empty Ids
  and safely quotes generated table names.
- React Native MMKV preserves deletion tombstones and contains malformed content
  and listener failures; Automerge and Yjs validate TinyBase document roots
  before loading or applying changes, while Automerge still allows unrelated
  root metadata.
- Browser storage, IndexedDB, PowerSync, SQLite, PostgreSQL, Automerge, and Yjs
  notifications route parsing and listener failures through ignored-error
  handling.
- File persistence atomically replaces data while preserving modes and symbolic
  links, and its auto-load follows replacements without duplicate self-loads;
  OPFS always closes successful writes and aborts failed ones.

### UI And Lifecycle

- Solid primitives no longer register Store listeners during server rendering.
- React and Solid asynchronous resource hooks destroy stale or post-unmount
  results, hide resources during replacement, await destruction, contain
  failures, and serialize Solid replacements behind previous cleanup.
- Solid and Svelte DOM and Inspector packages are explicitly client-only, so
  server builds fail cleanly during resolution.
- Solid DOM table wrappers keep table, query, and slice metadata reactive, while
  Solid Inspector actions and custom Cell renderers react to editability and
  Cell Id changes.
- Solid useUndoInformation and useRedoInformation now return Accessors for
  availability, checkpoint Id, and label values.
- Object and array editors mark JSON with the wrong container type invalid, and
  React, Solid, and Svelte paginators normalize boundary offsets and clamp
  previous navigation to zero.
- React and Solid paginators defer offset corrections until after rendering, and
  Provider registrations in all three UI modules preserve the correct resource
  when duplicate Id owners are removed.

### Packaging And Performance

- TinyBase errors now use compact numeric codes documented in the Error Codes
  guide.
- The build now classifies Svelte modules correctly and verifies generated
  JavaScript exports against declared public values.
- Accidental React, Solid, DOM, and IndexedDB helper exports have been removed,
  while createDurableObjectSqlStoragePersister is exported from the omni module
  as declared.
- The getTransactionMergeableChanges declaration now distinguishes its default
  unhashed result from explicitly requested hashed changes.
- Internal iteration paths now avoid unnecessary allocations, while invalid
  Store JSON setters complete synchronously without creating Promises or
  microtasks.
- Metric extrema and Cartesian chart summaries now handle large datasets without
  variadic argument limits or quadratic category de-duplication.

---

# v9.2

TinyBase v9.2 makes the library easier for coding agents and AI systems to
discover, evaluate, understand, and use correctly.

Although there are no changes to TinyBase source code, this is more than just an
AI-specific documentation pass. The package and website metadata now describes
TinyBase using the concrete problems it solves: reactive in-memory data, offline
and local-first applications, persistence, CRDTs, and synchronization. This
helps search and retrieval systems connect an application requirement to
TinyBase before the library name is already known.

## Agent Documentation And Retrieval

The website now publishes a concise [`llms.txt`](https://tinybase.org/llms.txt)
orientation file and a fuller
[`llms-full.txt`](https://tinybase.org/llms-full.txt) agent guide. A new [Why
TinyBase?](/guides/the-basics/why-tinybase/) guide explains when TinyBase is a
good architectural fit, when it is not, and which Store, persistence,
synchronization, and UI pieces to start with.

The repository also includes configuration for current documentation to be
indexed by [Context7](https://context7.com/), as well as machine-readable
structured metadata for ordinary search and retrieval systems.

## An Official TinyBase Skill

The repository now contains an official
[`build-with-tinybase`](https://tinybase.org/skills/build-with-tinybase/SKILL.md)
agent skill. It guides coding agents through architecture selection,
scaffolding, safe extension of generated applications, and behavioral
verification.

The skill treats persistence and synchronization as behaviors to prove, not just
code that compiles. It instructs agents to verify persisted state across a real
reload and synchronized state between multiple clients.

## Agent-Friendly Scaffolding

The [`create-tinybase`](https://github.com/tinyplex/create-tinybase) scaffolding
tool now exposes its current options as JSON, documents its non-interactive
mode, and generates an architecture-specific `AGENTS.md` in every new project.
This gives agents a deterministic path from application requirements to a
complete, working TinyBase app.

Agents can inspect the current generator contract with:

```sh
npm create tinybase@latest -- --list-options
```

The generated guidance records the chosen language, UI framework, persistence,
synchronization, and schema options, identifies the important files, and states
the verification expected for that architecture.

If you're a human, you shouldn't notice or mind these changes. If you're an
agent, we hope this makes it easier to find and use TinyBase correctly. Either
way, let us know how it goes!

---

# v9.1

## Required Schema Fields

Schemas can now mark a Cell or Value as required without providing a default
value ([#173](https://github.com/tinyplex/tinybase/issues/173)). Full writes now
reject Rows or Values that omit a required non-default field, while preserving
the existing rule that a `default` also implies 'requiredness' (and will be
filled automatically if omitted).

```js
const requiredSchemaStore = createStore().setTablesSchema({
  pets: {
    species: {type: 'string', required: true},
    sold: {type: 'boolean', default: false},
  },
});

requiredSchemaStore.setRow('pets', 'fido', {species: 'dog'});
console.log(requiredSchemaStore.getRow('pets', 'fido'));
// -> {species: 'dog', sold: false}

requiredSchemaStore.setRow('pets', 'felix', {});
console.log(requiredSchemaStore.hasRow('pets', 'felix'));
// -> false
console.log(requiredSchemaStore.getRow('pets', 'felix'));
// -> {}
```

The v9.1.1 patch also updates the schematizers for Zod, Valibot, ArkType,
TypeBox, Yup, and Effect Schema so that required fields in those libraries are
reflected as `required: true` in the generated TinyBase schemas.

## Custom Sorting

This release adds custom sorting for sorted Row Id APIs, so applications can opt
into numeric or domain-specific ordering without changing TinyBase's existing
alphanumeric default behavior.

The getSortedRowIds method and addSortedRowIdsListener method now support a
custom `sorter` function in the SortedRowIdsArgs object. The useSortedRowIds
hook and getSortedRowIds Svelte function also accept the sorter positionally
([#190](https://github.com/tinyplex/tinybase/issues/190),
[#213](https://github.com/tinyplex/tinybase/issues/213)).

```js
const numericSortStore = createStore();
['1', '10', '2'].forEach((rowId) =>
  numericSortStore.setRow('pets', rowId, {sold: false}),
);
const numericRowIdSorter = (sortKey1, sortKey2) =>
  Number(sortKey1) - Number(sortKey2);

console.log(
  numericSortStore.getSortedRowIds({
    tableId: 'pets',
    sorter: numericRowIdSorter,
  }),
);
// -> ['1', '2', '10']
```

**Breaking change:** In the `ui-solid` and `ui-svelte` modules, the positional
Store argument for `useSortedRowIds` and `getSortedRowIds` respectively has
moved one slot later to make room for a positional custom sorter. If you pass a
Store as the final positional argument, add `undefined` before it, or switch to
the object argument form.

## Index Presence Helpers

The Indexes interface already exposes the hasIndex method and hasSlice method.
This release also adds reactive helpers for UI integrations: `useHasIndex` and
`useHasSlice` for React and Solid, and `hasIndex` and `hasSlice` for Svelte
([#163](https://github.com/tinyplex/tinybase/issues/163)). The Indexes interface
also now exposes a addHasIndexListener method and addHasSliceListener method.

---

# v9.0

This release has no new features; just fixes and reliability improvements.

TinyBase v9.0 is all about addressing issues from the community - and making
local-first apps behave better in production. The areas addressed include
persistence, synchronization, schema defaults, infrastructure limits, and
edge-case query semantics.

There is one new configuration option (for more selective Value persistence),
but otherwise the wider theme is reliability. This release hardens WebSocket
synchronization, Durable Object storage, PowerSync startup, custom Persister
loading, and a few type and documentation edges so that apps recover and sync
more cleanly under real-world conditions.

We hope you enjoy using TinyBase and if you find further issues, keep them
coming!

## Persistence Subsets

This release adds finer-grained configuration for tabular database Persisters,
allowing Values persistence to be limited to selected Value Ids
([#279](https://github.com/tinyplex/tinybase/issues/279)).

For apps that keep durable state and UI-only state in the same Store, the
DpcTabularValues `load` and `save` properties can now use an array of Value Ids
instead of a simple boolean:

```js
const valuesSubsetDatabasePersisterConfig = {
  mode: 'tabular',
  values: {
    load: ['selectedPet', 'open'],
    save: ['selectedPet'],
  },
};

console.log(valuesSubsetDatabasePersisterConfig.values.load);
// -> ['selectedPet', 'open']
```

When a subset is configured, unlisted Values in the Store are not saved, and
unlisted columns in the Values database table are left untouched.

## WebSocket Synchronization Fixes

WebSocket Synchronizers can now fragment large synchronization payloads and
reassemble them on receipt. This helps deployments behind infrastructure with
WebSocket message size limits, such as Cloudflare Workers and Durable Objects
([#261](https://github.com/tinyplex/tinybase/issues/261)).

The createWsSynchronizer and createWsServer functions now accept an optional
fragment size argument. Incomplete fragment buffers expire using the existing
request timeout, which can also now be set on createWsServer. Durable Object
servers can override the getFragmentSize and getRequestTimeoutSeconds methods to
set the same behavior for messages they send.

The WebSocket Synchronizer documentation now also clarifies that WsServer paths
come from WebSocket URL paths, not MergeableStore Ids, so clients that need
separate synchronization groups should connect to different URL paths
([#206](https://github.com/tinyplex/tinybase/issues/206)).

When a persisted WsServer path starts after having no connected clients, it now
loads its persisted Store before starting synchronization. This means the first
client to reconnect is sent only the data it is missing, instead of receiving
the whole persisted Store as a fresh change
([#205](https://github.com/tinyplex/tinybase/issues/205)).

## Schema Default Synchronization Fixes

Schema defaults inserted automatically into MergeableStores now use neutral
timestamps, so defaulted Values and Cells no longer overwrite newer synced data
from another peer. Explicit writes of default values still receive normal
timestamps ([#167](https://github.com/tinyplex/tinybase/issues/167)).

## PowerSync Persistence Fixes

The PowerSync Persister now updates existing tabular rows before inserting
missing ones, instead of replacing whole rows during upserts. This avoids
flooding PowerSync upload queues with replacement writes when schema validation
causes loaded data to be written back unchanged on startup
([#262](https://github.com/tinyplex/tinybase/issues/262)).

## Custom Persister Loading Fixes

Custom Persisters can now return `undefined` from `getPersisted` to indicate
that there is no persisted content. Loading then uses `initialContent` if it was
provided, or otherwise leaves the Store unchanged without invoking the ignored
error handler ([#161](https://github.com/tinyplex/tinybase/issues/161)).

## Durable Object Persistence Fixes

The Durable Object SQL Storage Persister's fragmented mode now stores table row
data as one SQL row per TinyBase Row, instead of one SQL row per Cell. This
reduces the number of SQLite writes for wide Rows while preserving the
fragmented mode's protection from Cloudflare's 2MB row limit. Existing
cell-level fragmented data is still loaded and is cleaned up when the Row is
next saved ([#268](https://github.com/tinyplex/tinybase/issues/268)).

## Query Transaction Fixes

Grouped queries, including those with having clauses, now correctly return their
current result when a query definition is added during an active Store
transaction ([#259](https://github.com/tinyplex/tinybase/issues/259)).

## Query Documentation Clarifications

The TinyQL documentation now explicitly describes that a Row only appears in a
query result when at least one selected Cell or calculated value is defined. If
all selected values for a Row resolve to `undefined`, no ResultRow is created
for that Row ([#183](https://github.com/tinyplex/tinybase/issues/183)).

## Type Fixes

The schema-aware MergeableContent, MergeableChanges, persisted content, and
Persister listener types now validate content being set or loaded in the same
way as Store setters. This catches invalid Cell or Value Ids and values in
custom Persisters and MergeableStore setters
([#178](https://github.com/tinyplex/tinybase/issues/178)).

## Breaking Change

This release is a major version because the Durable Object SQL Storage
Persister's fragmented mode uses a new storage layout. TinyBase v9.0 can read
the old cell-level fragmented data written by earlier releases, but once it
saves the new row-level fragmented data, older TinyBase versions are not
designed to read that data back. Apps using fragmented Durable Object SQL
storage should not roll those Durable Objects back to an earlier TinyBase
version after v9.0 has written to them.

## Thank You

Thanks to everyone whose reports and fixes shaped this release:

[Dheeraj](https://github.com/dheerajvs), [Jakub
Riedl](https://github.com/jakubriedl), [Patryk
Wegrzyn](https://github.com/patrykwegrzyn), [Damilola
Romniyi](https://github.com/dsrominiyi), [Andrew
Glago](https://github.com/a11rew), [wattroll](https://github.com/wattroll),
[Will Honey](https://github.com/willhoney7), and [Daniel
Berndt](https://github.com/danielberndt).

Could not do it without you!

---

# v8.5

## React Chart Components

This release adds the new ui-react-dom-charts module, providing reactive SVG
chart components for React apps.

The LineChart component and BarChart component can render data directly from a
Store Table, or from a Queries ResultTable, using the same Provider context
patterns as the rest of the React UI modules. For more complex charts, the
CartesianChart component can compose multiple LineSeries component children and
BarSeries component children in one SVG.

![LineChart component (React)](/shots/styled-chart-react-demo.png 'LineChart
component (React)')

A chart can be bound to a Table with just the Table Id and the Cell Ids to use
for the x and y values:

```jsx
import React from 'react';
import {createRoot as createReactRoot} from 'react-dom/client';
import {
  CartesianChart,
  LineChart,
  LineSeries,
} from 'tinybase/ui-react-dom-charts';

const chartStore = createStore();
const app = document.createElement('div');
const root = createReactRoot(app);

chartStore.setTable('sales', {
  jan: {month: 'Jan', order: 1, profit: 4, revenue: 12},
  feb: {month: 'Feb', order: 2, profit: 7, revenue: 18},
  mar: {month: 'Mar', order: 3, profit: 5, revenue: 15},
});

const MyChart = () => (
  <LineChart
    tableId="sales"
    store={chartStore}
    xCellId="month"
    yCellId="revenue"
    sortCellId="order"
  />
);

root.render(<MyChart />); // !act

console.log(app.firstChild?.nodeName.toLowerCase());
// -> 'svg'
```

To plot multiple series in the same chart, use the CartesianChart component as
the shared frame and declare each child series explicitly:

```jsx
const MyCompositeChart = () => (
  <CartesianChart tableId="sales" store={chartStore}>
    <LineSeries
      className="revenue"
      label="Revenue"
      xCellId="month"
      yCellId="revenue"
      sortCellId="order"
    />
    <LineSeries
      className="profit"
      label="Profit"
      xCellId="month"
      yCellId="profit"
      sortCellId="order"
    />
  </CartesianChart>
);

const compositeChartApp = document.createElement('div');
createReactRoot(compositeChartApp).render(<MyCompositeChart />); // !act
console.log(compositeChartApp.querySelectorAll('.line-series').length);
// -> 2
```

The same CartesianChart frame can include zero or one XAxis component and YAxis
component child. These configuration children let you override inferred axis
titles, numeric bounds, explicit ticks, tick counts, tick formatters, and
axis-specific class names without adding more top-level chart props.

![Axis Overrides demo (React)](/shots/axis-overrides-react-demo.png 'Axis
Overrides demo (React)')

The Axis Overrides demo shows this pattern with numeric timestamps formatted as
dates on the x axis, and revenue ticks formatted as dollar amounts on the y
axis.

The Time Axes demo focuses on date handling directly, showing ISO date strings
that infer a time scale and Unix second timestamps that use `scale="time"` and
`timestampUnit="second"`.

Chart presentation is handled with CSS. The chart components emit stable SVG
class names for grid lines, axes, data marks, and tooltips, so you can keep data
binding in props and visual styling in stylesheets.

Read more in the Using Charts guide and the Chart Components (React) demos.

The `create-tinybase` CLI tool also now includes a Charting app option, so you
can scaffold a complete editable table with reactive chart output by running
`npm create tinybase@latest`.

There are no intended breaking changes in this release. Please try the new chart
components and let us know which chart types or styling hooks would be most
useful next.

---

# v8.4

## Solid DOM Components And Inspector

This release completes TinyBase's Solid support with two new additions: the
ui-solid-dom module and the ui-solid-inspector module.

The ui-solid-dom module provides browser-ready Solid components for rendering
and editing TinyBase data as HTML tables. They mirror the React DOM components,
but use Solid components and Accessors throughout.

![SortedTableInHtmlTable (Solid)](/shots/sortedtableinhtmltable-solid-demo.png 'SortedTableInHtmlTable (Solid)')

Alongside the table components, the new ui-solid-inspector module brings the
TinyBase development inspector to Solid apps too, making it easy to inspect and
edit Stores, Indexes, Relationships, and Queries during development:

![Inspector (Solid)](/shots/inspector-solid-demo.png 'Inspector (Solid)')

A small Solid app can use both modules together:

```jsx
import {render} from 'solid-js/web';
import {createRoot} from 'solid-js';
import {CellView, Provider, useCell} from 'tinybase/ui-solid';
import {TableInHtmlTable} from 'tinybase/ui-solid-dom';
import {Inspector} from 'tinybase/ui-solid-inspector';

const domStore = createStore().setTable('pets', {
  fido: {species: 'dog', color: 'brown'},
  felix: {species: 'cat', color: 'black'},
});
const inspectorStore = createStore().setTable('pets', {
  fido: {species: 'dog'},
});

const appSolid = document.createElement('div');
const disposeAppSolid = render(
  () => (
    <>
      <TableInHtmlTable tableId="pets" store={domStore} editable={true} />
      <Provider store={inspectorStore}>
        <Inspector open={true} />
      </Provider>
    </>
  ),
  appSolid,
);

console.log(appSolid.querySelectorAll('tbody tr').length);
// -> 2
console.log(typeof Inspector);
// -> 'function'

disposeAppSolid();
```

Read more in the Using Solid DOM Components guide and the Inspector (Solid)
demo.

## New Solid Demos

This release also adds a complete set of Solid UI component demos, plus a
Countries demo and an Inspector demo, so you can see the new modules working
across Stores, Indexes, Relationships, Queries, and editable views.

![EditableValueView (Solid)](/shots/editablevalueview-solid-demo.png 'EditableValueView (Solid)')

These demos intentionally mirror the React set where possible, making it easier
to compare implementation patterns across frameworks.

There are no intended breaking changes in this release. If you spot any issues
with the new Solid DOM components or the Solid inspector, please let us know!

---

# v8.3

## Solid Support

This release adds the new ui-solid module, bringing TinyBase's reactive Store
bindings to Solid apps. It provides Solid primitives that return Accessor
functions, listener primitives that clean up with Solid's lifecycle, Provider
context helpers, and view components for rendering Store data directly in a
Solid component tree.

The primitives follow Solid's fine-grained reactivity model. They read TinyBase
data immediately, then update the Accessor when the underlying Store data
changes:

```js
const solidStore = createStore().setCell('pets', 'fido', 'color', 'brown');

createRoot((dispose) => {
  const color = useCell('pets', 'fido', 'color', solidStore);

  console.log(color());
  // -> 'brown'

  dispose();
});
```

The module also includes Solid view components and a Provider component, so you
can assemble UI directly from TinyBase data while still taking advantage of
Solid's selective updates:

```jsx
const solidApp = document.createElement('div');
document.body.appendChild(solidApp);

const disposeSolid = render(
  () =>
    CellView({
      tableId: 'pets',
      rowId: 'fido',
      cellId: 'color',
      store: solidStore,
    }),
  solidApp,
);

console.log(solidApp.textContent);
// -> 'brown'

disposeSolid();
```

Read more in the Building UIs With Solid guides and the ui-solid module
documentation.

A huge thanks to [Daniel Grant](https://github.com/djgrant) for designing and
implementing this new Solid support! Please let us know how it works for you and
if you have any feedback or suggestions.

## Queries From Queries

Also in this release, TinyQL queries can now use the result of another query as
their source. This lets you build complex results in small, readable steps - for
example, first finding all dogs, and then querying that result to find just the
brown ones:

```js
const queryStore = createStore().setTable('pets', {
  fido: {species: 'dog', color: 'brown'},
  felix: {species: 'cat', color: 'black'},
  cujo: {species: 'dog', color: 'black'},
});

const queryQueries = createQueries(queryStore)
  .setQueryDefinition('dogs', 'pets', ({select, where}) => {
    select('color');
    where('species', 'dog');
  })
  .setQueryDefinition('brownDogs', true, 'dogs', ({select, where}) => {
    select('color');
    where('color', 'brown');
  });

console.log(queryQueries.getResultTable('brownDogs'));
// -> {fido: {color: 'brown'}}
```

The `true` argument tells setQueryDefinition that `dogs` is another query
result, not a Table in the underlying Store. This works in query clauses too, so
you can select or join from query results as your TinyQL definitions become more
modular.

## Schematizer Enums

This release addresses enum types in the schematizers. For example, Zod enums
are now schematized as string types, rather than being rejected as invalid. This
is also now documented accordingly.

There are no intended breaking changes in this release. If you try the new Solid
bindings in particular, please let us know how they fit your expectations of
building Solid apps - and good luck!

---

# v8.2

## Svelte DOM Components And Inspector

This release completes TinyBase's Svelte support with two new additions: the
ui-svelte-dom module and the ui-svelte-inspector module.

The ui-svelte-dom module provides browser-ready Svelte components for rendering
and editing TinyBase data as HTML tables. They mirror the React DOM components,
but use Svelte component composition and props throughout:

![SortedTableInHtmlTable (Svelte)](/shots/sortedtableinhtmltable-svelte-demo.png 'SortedTableInHtmlTable (Svelte)')

```svelte
<script>
  import {createStore} from 'tinybase';
  import {TableInHtmlTable} from 'tinybase/ui-svelte-dom';

  const store = createStore().setTable('pets', {
    fido: {species: 'dog', color: 'brown'},
    felix: {species: 'cat', color: 'black'},
  });
</script>

<TableInHtmlTable tableId="pets" {store} editable />
```

Alongside the table components, the new ui-svelte-inspector module brings the
TinyBase development inspector to Svelte apps too, making it easy to inspect and
edit Stores, Indexes, Relationships, and Queries during development:

![Inspector (Svelte)](/shots/inspector-svelte-demo.png 'Inspector (Svelte)')

```svelte
<script>
  import {createStore} from 'tinybase';
  import {Provider} from 'tinybase/ui-svelte';
  import {Inspector} from 'tinybase/ui-svelte-inspector';

  const store = createStore().setTable('pets', {
    fido: {species: 'dog'},
  });
</script>

<Provider {store}>
  <Inspector />
</Provider>
```

Read more in the Using Svelte DOM Components guide and the Inspecting Data
guide.

## New Demos

This release also adds a complete set of Svelte UI component demos, plus an
Inspector demo, so you can see the new modules working across Stores, Indexes,
Relationships, Queries, and editable views.

![EditableValueView (Svelte)](/shots/editablevalueview-svelte-full-demo.png 'EditableValueView (Svelte)')

These demos intentionally mirror the React set where possible, making it easier
to compare implementation patterns across frameworks.

There are no intended breaking changes in this release. If you spot any issues
with the new Svelte DOM components or the Svelte inspector, please let us know!

---

# v8.1

## Svelte Support

This highly-anticipated release introduces the new ui-svelte module, bringing
native Svelte 5 runes-based reactive bindings to TinyBase. The module provides
reactive functions and view components for building reactive UIs without any
additional state management.

Reactive functions return a reactive object backed by Svelte's reactivity. Any
component that reads `current` from it will automatically re-render when the
underlying TinyBase data changes:

```svelte
<script>
  import {createStore} from 'tinybase';
  import {getCell} from 'tinybase/ui-svelte';

  const store = createStore().setCell('pets', 'fido', 'color', 'brown');
  const color = getCell('pets', 'fido', 'color', store);
</script>

<p>Color: {color.current}</p>
```

The getCell function and the getValue function provide a writable `current`
property that pairs naturally with Svelte's `bind:` directive for two-way data
binding:

```svelte
<script>
  import {getCell} from 'tinybase/ui-svelte';

  const color = getCell('pets', 'fido', 'color', store);
</script>

<input bind:value={color.current} />
```

All reactive functions accept reactive getter functions as parameters — the
MaybeGetter type (`T | (() => T)`) — so passing `() => rowId` from a `$state`
variable causes the function to reactively track which row it reads, without
unmounting and remounting.

The module further includes a provider component and context helpers for sharing
TinyBase objects across a component tree, and many built-in view components for
assembling UIs directly from Store data.

Read more in the ui-svelte module documentation and the Building UIs With Svelte
guide.

## New Demos

To showcase the new Svelte support, we have created two new Svelte-specific
demos: a Hello World (Svelte) demo and a Countries (Svelte) demo. Check them out
to see the new module in action.

The `create-tinybase` CLI tool also now includes an option to create a Svelte
demo project, so you can easily get started with Svelte and TinyBase in exactly
the same way you can with React:

```bash
> npm create tinybase@latest

📦 Creating your project...
```

## Breaking Changes

If you tried the ui-svelte module in earlier beta releases, there are some
intentional breaking changes made to ensure the API is more idiomatic for
Svelte. What was `useX` is now a reactive `getX` or `hasX` function, so for
example `useCell` has become the getCell function and `useHasCell` has become
the hasCell function. Context lookups also use `getX`, as with the getMetrics
function, but those return TinyBase objects directly from Provider context
rather than reactive `current`-based wrappers. Listener functions now use `onX`;
so for example `useCellListener` has become the onCell function. The old
`useBindableCell` and `useBindableValue` beta names have also gone away because
the getCell function and getValue function expose the writable scalar accessors
directly.

This release also contains a minor breaking change since v8.0. The
`tinybase/omni` module no longer includes the ui-react module, ui-react-dom
module, or ui-react-inspector module. Since the ui-svelte module exports many of
the same names, including both in a single flat namespace would cause silent
name collisions.

If you were importing React UI helpers from `tinybase/omni`, update your
imports:

```js ignore
// Before
import {createStore, useCell, Provider} from 'tinybase/omni';

// After
import {createStore} from 'tinybase/omni';
import {useCell, Provider} from 'tinybase/ui-react';
```

(Sorry about that!)

## We need your help

We hope you enjoy exploring this early new Svelte support. But we really need
feedback on how it works and whether or not you find it easy and idiomatic to
work with! Please let us know in the issues, discussions, or on social media.
Thanks and good luck!

---

# v8.0

## Object And Array Types

This release extends the range of types that a Cell or Value can hold.
Previously, TinyBase supported `string`, `number`, `boolean`, and (since v7.0)
`null`. Now you can also store plain JavaScript **objects** and **arrays**
directly in a Store.

```js
const store = createStore();

store.delTables().setRow('pets', 'fido', {
  species: 'dog',
  traits: {friendly: true, energetic: true},
  vaccinations: ['rabies', 'distemper', 'parvovirus'],
});

console.log(store.getCell('pets', 'fido', 'traits'));
// -> {friendly: true, energetic: true}

console.log(store.getCell('pets', 'fido', 'vaccinations'));
// -> ['rabies', 'distemper', 'parvovirus']
```

Internally, objects and arrays are stored as JSON-encoded strings with a special
prefix character, so they round-trip transparently through persistence layers.
But in and out of your application code, the Store API always expects or returns
them as native JavaScript values.

Schemas also gain `object` and `array` as valid types:

```js
store.setTablesSchema({
  pets: {
    species: {type: 'string'},
    traits: {type: 'object', default: {}},
    vaccinations: {type: 'array', default: []},
  },
});

store.setRow('pets', 'fido', {species: 'dog'});
console.log(store.getRow('pets', 'fido'));
// -> {species: 'dog', traits: {}, vaccinations: []}

store.delSchema();
```

Note that TinyBase does not deeply validate the contents of objects or arrays
when a schema is applied - it simply checks that the value is of the right
top-level type. For deeper validation, consider combining with a
[Middleware](/guides/the-basics/using-middleware/) callback. On which note...

## Introducing Middleware

This release introduces a powerful new system for intercepting and transforming
data as it flows into your TinyBase Store. Middleware callbacks can be
registered to fire before data is written to the Store, allowing you to modify,
validate, or even reject changes before they take effect.

```jsx
import {createMiddleware} from 'tinybase';

const middleware = createMiddleware(store);
middleware.addWillSetCellCallback((tableId, rowId, cellId, cell) => {
  if (tableId === 'pets' && cellId === 'age' && cell < 0) {
    // Reject negative ages by returning undefined
    return undefined;
  }
  // Otherwise, allow the change to proceed unmodified
  return cell;
});
```

Read more in our new comprehensive Using Middleware guide, which includes
examples of using Middleware for data validation, transformation, and more.

Middleware complements listeners but is distinct in that it runs before changes
are applied to the Store, whereas listeners run after. Middleware can modify the
data that listeners see, and can prevent changes from being applied at all by
returning `undefined`. In conjunction with schemas, Middleware provides a
powerful way to enforce data integrity and implement complex data
transformations - and it should work in synchronization environments too.

Many, many thanks to [Brandon Mason](https://github.com/bitmage) for designing
and implementing this concept. Despite the major version number, we trust there
are no breaking changes in this release. But please let us know if you find any!

---

# v7.3

## Introducing State Hooks

This release introduces a new family of convenience hooks that follow React's
`useState` pattern, making it even easier to read and write TinyBase data in
your React components.

Each state hook returns a tuple containing both the current value and a setter
function, eliminating the need to use separate getter and setter hooks.

State hooks combine the functionality of getter hooks (like the useRow hook) and
setter callback hooks (like the useSetRowCallback hook) into a single,
convenient API that feels just like React's `useState`:

```jsx
import {useCellState} from 'tinybase/ui-react';

store.setRow('pets', 'fido', {
  species: 'dog',
  color: 'brown',
});

const PetEditor = () => {
  const [color, setColor] = useCellState('pets', 'fido', 'color', store);

  return (
    <div>
      <div>Color: {color}</div>
      <button onClick={() => setColor('black')}>Change Color</button>
    </div>
  );
};
```

## Available State Hooks

This release includes eight new state hooks covering the most common data access
patterns:

- The useTablesState hook for reading and writing all Tables
- The useTableState hook for reading and writing a single Table
- The useRowState hook for reading and writing a single Row
- The useCellState hook for reading and writing a single Cell
- The useValuesState hook for reading and writing all Values
- The useValueState hook for reading and writing a single Value
- The useParamValuesState hook for reading and writing all query ParamValues
- The useParamValueState hook for reading and writing a single query ParamValue

These hopefully mean less boilerplate, are particularly useful when building
forms, editors, or any interactive UI that needs bidirectional data binding.

## Demo Updates

We've updated a few of the demos to showcase these new state hooks:

- The Countries demo now uses the useCellState hook for the star/unstar toggle
  functionality.
- The Todo App demo uses the useCellState hook to simplify todo completion
  toggling, and the useValueState hook for managing the selected type filter.
- The Car Analysis demo uses the useParamValueState hook to manage query
  parameters for dimensions, measures, and aggregates. Much more elegant!

Check out these demos to see the state hooks in action.

---

# v7.2

## Introducing Parameterized Queries!

This release introduces parameterized queries to TinyQL - finally!

These allow you to define queries using named 'params' that you can then easily
update to change the query's results - without redefining the whole query each
time.

Let's take a look with a simple example:

```js
store.setTable('pets', {
  fido: {age: 2, species: 'dog'},
  felix: {age: 1, species: 'cat'},
  cujo: {age: 3, species: 'dog'},
});

const queries = createQueries(store).setQueryDefinition(
  'petsBySpecies',
  'pets',
  ({select, where, param}) => {
    select('age');
    where('species', param('species'));
  },
  {species: 'dog'}, // Initial param value
);

console.log(queries.getResultTable('petsBySpecies'));
// -> {fido: {age: 2}, cujo: {age: 3}}

// Update the 'species' param to 'cat' to change the results:
queries.setParamValue('petsBySpecies', 'species', 'cat');
console.log(queries.getResultTable('petsBySpecies'));
// -> {felix: {age: 1}}
```

You can of course have multiple params in a query definition, and use them in
any part of the query definition that you would like. Listeners also work as
expected - if you are listening to a query's results, and you change a param
that affects those results, your listener will be called accordingly.

This is TinyBase so you should not be too surprised... but params themselves are
reactive! You can get and listen to their values with the getParamValue method
and addParamValueListener method, for example.

For React users, we also shipped a bunch of new hooks that cover params in
exactly the way you would expect, including the useSetParamValueCallback hook
and the useSetParamValuesCallback hook, which let you easily update param values
from, say, an event handler in your application.

We know this has been a long-awaited feature, so we hope you enjoy it! See the
TinyQL guide for more details, and please let us know how it goes!

## Demos

We have updated the Movie Database demo to use parameterized queries, and as a
result is more efficient and easier to (we think) understand. See the
`yearGenreMovies`, `directedMovies`, and `appearedMovies` queries to see params
in action.

We have also updated the Car Analysis demo to use just one single parameterized
query for the whole app!

## Full API additions

This release includes the following new Queries interface methods:

- getParamValues method
- getParamValue method
- setParamValues method
- setParamValue method
- addParamValuesListener method
- addParamValueListener method

It also includes the following new React hooks:

- useParamValues hook
- useParamValue hook
- useSetParamValuesCallback hook
- useSetParamValueCallback hook
- useParamValuesListener hook
- useParamValueListener hook

Check out the API docs for each. They should seem very familiar.

Please check out this new release and let us know what you think!

---

# v7.1

This release introduces **Schematizers**, a new system for converting schemas
from popular validation libraries into TinyBase's schema format.

## Schematizers

Schematizers provide a bridge between external schema validation libraries (like
Zod, TypeBox, and Valibot) and TinyBase's TablesSchema and ValuesSchema formats.
Instead of manually writing TinyBase schemas, you can now convert existing
schemas at runtime:

```js
import {createZodSchematizer} from 'tinybase/schematizers/schematizer-zod';
import {z} from 'zod';

const schematizer = createZodSchematizer();

const zodSchema = {
  pets: z.object({
    species: z.string(),
    age: z.number(),
    sold: z.boolean().default(false),
  }),
};

const schematizedStore = createStore().setTablesSchema(
  schematizer.toTablesSchema(zodSchema),
);

schematizedStore.setRow('pets', 'fido', {species: 'dog', age: 3});
console.log(schematizedStore.getRow('pets', 'fido'));
// -> {species: 'dog', age: 3, sold: false}
```

Schematizers perform best-effort conversions, extracting basic type information
(string, number, boolean), defaults, and nullable settings from your schemas.

This release includes support for:

- **Zod** via the createZodSchematizer function
- **TypeBox** via the createTypeBoxSchematizer function
- **Valibot** via the createValibotSchematizer function
- **ArkType** via the createArkTypeSchematizer function
- **Yup** via the createYupSchematizer function
- **Effect Schema** via the createEffectSchematizer function

For more information, see the Using Schematizers guide.

---

# v7.0

This important (and slightly breaking!) release adds support for `null` as a
valid Cell and Value type, alongside `string`, `number`, and `boolean`.

## Null Type Support

You can now set Cells and Values to `null`:

```js
store.setCell('pets', 'fido', 'species', 'dog');
store.setCell('pets', 'fido', 'color', null);

console.log(store.getCell('pets', 'fido', 'color'));
// -> null

console.log(store.hasCell('pets', 'fido', 'color'));
// -> true
```

To allow `null` values in your schema, use the new `allowNull` property:

```js
store.setTablesSchema({
  pets: {
    species: {type: 'string'},
    color: {type: 'string', allowNull: true},
  },
});

store.setCell('pets', 'fido', 'color', null);
// Valid because allowNull is true

store.setCell('pets', 'fido', 'species', null);
// Invalid - species does not allow null

store.delSchema();
```

## Important Distinction: `null` vs `undefined`

It's crucial to understand the difference between `null` and `undefined` in
TinyBase:

- `null` is an explicit value. A Cell set to `null` exists in the Store.
- `undefined` means the Cell does not exist in the Store.

This means that the hasCell method will return `true` for a Cell with a `null`
value:

```js
store.setCell('pets', 'fido', 'color', null);
console.log(store.hasCell('pets', 'fido', 'color'));
// -> true

store.delCell('pets', 'fido', 'color');
console.log(store.hasCell('pets', 'fido', 'color'));
// -> false

store.delTables();
```

## Breaking Change: Database Persistence

**Important:** This release includes a breaking change for applications using
database persisters (the Sqlite3Persister, PostgresPersister, or PglitePersister
interfaces, for example).

SQL `NULL` values are now loaded as TinyBase `null` values. Previously, SQL
`NULL` would result in Cells being absent from the Store. Now, SQL `NULL` maps
directly to TinyBase `null`, which means:

- Tables loaded from SQL databases will be **dense** rather than **sparse**
- Every Row will have every Cell Id present in the table schema
- Cells that were SQL `NULL` will have the value `null`

Example of the roundtrip transformation via a SQLite database:

```js
import sqlite3InitModule from '@sqlite.org/sqlite-wasm';
import {createSqliteWasmPersister} from 'tinybase/persisters/persister-sqlite-wasm';

const sqlite3 = await sqlite3InitModule();
let db = new sqlite3.oo1.DB(':memory:', 'c');

store.setTable('pets', {
  fido: {species: 'dog'},
  felix: {species: 'cat', color: 'black'},
});

const tabularPersister = createSqliteWasmPersister(store, sqlite3, db, {
  mode: 'tabular',
  tables: {save: {pets: 'pets'}, load: {pets: 'pets'}},
});

await tabularPersister.save();
// After saving the the SQL database:
// SQL table: fido (species: 'dog', color: NULL)
//           felix (species: 'cat', color: 'black')

await tabularPersister.load();
// After loading again, the Store now has a dense table with an explicit null:

console.log(store.getRow('pets', 'fido'));
// -> {species: 'dog', color: null}
```

This is the correct semantic mapping since SQL databases have fixed schemas
where every row must account for every column. See the Database Persistence
guide for more details.

## Migration Guide

If you are using database persisters, you should:

1. **Review your data access patterns**: If you were checking `hasCell(...) ===
false` to detect missing data, you now need to check `getCell(...) === null` for
   null values.

2. **Update your schemas**: Add `allowNull: true` to Cell definitions that
   should permit null values:

```js ignore
store.setTablesSchema({
  pets: {
    species: {type: 'string'},
    color: {type: 'string', allowNull: true},
    age: {type: 'number', allowNull: true},
  },
});
```

3. **Consider memory implications**: Dense tables consume more memory than
   sparse tables. If you have large tables with many optional Cells, this could
   be significant.

---

# v6.7

This release includes support for the Origin Private File System (OPFS) in a
browser. The createOpfsPersister function is the main entry point, and is
available in the existing persister-browser module:

```js
import {createOpfsPersister} from 'tinybase/persisters/persister-browser';

const opfs = await navigator.storage.getDirectory();
const handle = await opfs.getFileHandle('tinybase.json', {create: true});

store.delTables().setTables({pets: {fido: {species: 'dog'}}});
const opfsPersister = createOpfsPersister(store, handle);

await opfsPersister.save();
// Store JSON will be saved to the OPFS file.

await opfsPersister.load();
// Store JSON will be loaded from the OPFS file.

await opfsPersister.destroy();
```

That's it! If you've used other TinyBase persisters, this API should be easy and
familiar to use.

One caveat: observability in OPFS is not yet standardized in browsers. This
means that the auto-load functionality of the persister may not work as
expected, although a best effort is made using the experimental
FileSystemObserverAPI, so please let us know how that works!

---

# v6.6

This release improves the Inspector tool, making it easier to debug, inspect,
and mutate your TinyBase stores.

![Inspector](/shots/inspector-react-demo.png 'Inspector')

As well as a modernized UI, new in this release is the ability to create,
duplicate, or delete tables, rows, values and cells directly within the
Inspector. Press the 'pencil' icon to start editing items, and then hover over
the new icons to see how to manipulate the data.

See the Inspecting Data guide for more information about how to use the
Inspector in your application during development.

# v6.5

This release includes the new persister-react-native-mmkv module, which allows
you to persist data in a React Native MMKV store via the
[react-native-mmkv](https://github.com/mrousavy/react-native-mmkv) library.

Usage should be as simple as this:

```js ignore
import {createMMKV} from 'react-native-mmkv';
import {createReactNativeMmkvPersister} from 'tinybase/persisters/persister-react-native-mmkv';

const storage = createMMKV();
store.setTables({pets: {fido: {species: 'dog'}}});
const persister = createReactNativeMmkvPersister(store, storage);

await persister.save();
// Store will be saved to the MMKV store.
```

A huge shout out to [Jérémy Barbet](https://github.com/JeremyBarbet) for this
new persister!

---

# v6.4

This release includes the new persister-react-native-sqlite module, which allows
you to persist data in a React Native SQLite database via the
[react-native-sqlite-storage](https://github.com/andpor/react-native-sqlite-storage)
library.

Usage should be as simple as this:

```js ignore
import {enablePromise, openDatabase} from 'react-native-sqlite-storage';
import {createStore} from 'tinybase';
import {createReactNativeSqlitePersister} from 'tinybase/persisters/persister-react-native-sqlite';

enablePromise(true);
const db = await openDatabase({name: 'my.db', location: 'default'});
const store = createStore().setTables({pets: {fido: {species: 'dog'}}});
const persister = createReactNativeSqlitePersister(store, db);

await persister.save();
// Store will be saved to the database.
```

Please let us know how you get on with this new Persister, and if you have any
feedback or suggestions.

---

# v6.3

This release includes the new persister-durable-object-sql-storage module, which
allows you to persist data in a Cloudflare Durable Object's SQLite-based storage
in conjunction with websocket-based synchronization (using the
WsServerDurableObject class).

Huge thanks to [Corey Jepperson](https://github.com/acoreyj) for implementing
the entirety of this functionality!

```js ignore
import {createMergeableStore} from 'tinybase';
import {createDurableObjectSqlStoragePersister} from 'tinybase/persisters/persister-durable-object-sql-storage';
import {WsServerDurableObject} from 'tinybase/synchronizers/synchronizer-ws-server-durable-object';

const config = {
  mode: 'fragmented',
  storagePrefix: 'my_app_',
};

export class MyDurableObject extends WsServerDurableObject {
  createPersister() {
    const store = createMergeableStore();
    const persister = createDurableObjectSqlStoragePersister(
      store,
      this.ctx.storage.sql,
      config,
    );
    return persister;
  }
}
```

Prior to this release, the only way to persist data in a Durable Object was to
use the persister-durable-object-storage module, which uses CloudFlare's
key-value storage backend behind the scenes.

However, Cloudflare's SQLite storage backend for Durable Objects offers
significantly better pricing compared to the key-value storage backend. The
SQLite storage backend is Cloudflare's recommended storage option for new
Durable Object namespaces.

Note that, before using this persister, you must configure your Durable Object
class to use SQLite storage by adding a migration to your `wrangler.toml` or
`wrangler.json` configuration file. Use `new_sqlite_classes` in your migration
configuration to enable SQLite storage for your Durable Object class. See the
module documentation for more information.

This release also addresses a local-storage persistence issue, #[257](https://github.com/tinyplex/tinybase/issues/257).

---

# v6.2

This release contains various packaging improvements and exposes some internal
HLC functions that are useful for people building their own persisters or
synchronizers.

## New `omni` module

There is a new `omni` module that is an explicit superset of everything in the
TinyBase ecosystem. It exports the features and functionality of every
`tinybase/*` module, including every persister, every synchronizer, and every UI
component. This is useful for applications that want to use multiple facets of
the overall TinyBase ecosystem and also benefit from the fact they share a lot
of code internally.

```js ignore
import {createStore, createSqliteBunPersister} from 'tinybase/omni';
```

However, it should go without saying that you should only use the `omni` module
if you have an aggressive tree-shaking bundler that can remove all the
persisters, synchronizers, and so on, that you do _not_ use. Experiment with
different bundler configurations to see what works best for your usage.

## with-schema exports

This release changes the `package.json` exports slightly so that imports of both
`/with-schema` and non-schema'd versions of the modules resolve to the same
JavaScript file. This reduces bundle size for apps that use both schema and
non-schema imports.

## HLC & hash functions

The common module (and hence tinybase module) now export the getHlcFunctions
function. This returns set of seven functions that can be used to create and
manipulate HLC (Hybrid Logical Clock) timestamps.

```js
import {getHlcFunctions} from 'tinybase';
const [getNextHlc, seenHlc, encodeHlc] = getHlcFunctions();
```

There are also several functions to help hash tabular and key-value data in a
way that is compatible with the internal MergeableStore implementation. These
include the getHash function and the getCellHash function, for example.

These are for pretty advanced use-cases! But you can use these in your own
systems to ensure the timestamps and hashes are compatible with the ones
generated in TinyBase MergeableStore objects.

## Moved types

The rarely-used GetNow and Hash types have been moved from the mergeable-store
module into the common module.

---

# v6.1

## In Summary

- [A new Persister for Bun](#bun-sqlite)'s embedded SQLite database.
- [Subset persistence](#subset-persistence) to load subsets of tables into a
  Store.
- [Destructured object
  arguments](#destructured-object-arguments-for-sorted-row-ids) for sorted Row
  Id methods and hooks.
- [A new startAutoPersisting method](#new-startautopersisting-method).

And more!

## Bun SQLite

This release includes a new Persister for the [embedded SQLite
database](https://bun.sh/docs/api/sqlite) available in the Bun runtime.

You use it by passing a reference to a Bun Database object into the
createSqliteBunPersister function:

```js bun
import {Database} from 'bun:sqlite';
import {createStore} from 'tinybase';
import {createSqliteBunPersister} from 'tinybase/persisters/persister-sqlite-bun';

const db = new Database(':memory:');
const store = createStore().setTables({pets: {fido: {species: 'dog'}}});
const persister = createSqliteBunPersister(store, db, 'my_tinybase');

await persister.save();
// Store will be saved to the database.

console.log(db.query('SELECT * FROM my_tinybase;').all());
// -> [{_id: '_', store: '[{"pets":{"fido":{"species":"dog"}}},{}]'}]

db.query(
  'UPDATE my_tinybase SET store = ' +
    `'[{"pets":{"felix":{"species":"cat"}}},{}]' WHERE _id = '_';`,
).run();
await persister.load();
console.log(store.getTables());
// -> {pets: {felix: {species: 'cat'}}}

await persister.destroy();
```

There's more information the documentation for the new persister-sqlite-bun
module.

## Subset persistence

Persisters that load and save data to an underlying database can now be
configured to only load a _subset_ of the rows in a table into a Store.

This is useful for reducing the amount of data that is loaded into memory, or
for working with a subset of data that is relevant to the current user, for
example.

Do this by specifying a `condition` in the Persister configuration. This is a
single string argument which is used as a SQL `WHERE` clause when reading and
observing data in the table.

For example, the following code will only load rows from the `pets` database
table where the `sold` column is set to `0`:

```js ignore
const subsetPersister = createSqliteWasmPersister(store, sqlite3, db, {
  mode: 'tabular',
  tables: {
    load: {pets: {tableId: 'pets', condition: '$tableName.sold = 0'}},
    save: {pets: {tableName: 'pets', condition: '$tableName.sold = 0'}},
  },
});
```

See the '[Loading subsets of database
tables](/guides/persistence/database-persistence/#loading-subsets-of-database-tables)'
section of the Database Persistence guide for more details. And a huge thank you
to Jakub Riedl ([@jakubriedl](https://github.com/jakubriedl)) for landing this
functionality!

## Destructured object arguments for sorted Row Ids

The getSortedRowIds method on the Store interface has a number of optional
parameters and it can be tiresome to fill in the defaults if you only want to
change the last one, for example. So this release introduces an override such
that you can pass an object with the parameters as properties.

So instead of:

```js ignore
store.getSortedRowIds('pets', undefined, undefined, undefined, 10);
```

You can now do:

```js ignore
store.getSortedRowIds({tableId: 'pets', limit: 10});
```

This pattern is also made available to the addSortedRowIdsListener method, the
useSortedRowIds hook, and the useSortedRowIdsListener hook.

## New startAutoPersisting method

The new startAutoPersisting method and stopAutoPersisting method on the
Persister interface act as convenience methods for starting (and stopping) both
the automatic loading and saving of data.

## New createMergeableStore getNow parameter

The createMergeableStore function now takes an optional `getNow` argument that
lets you override the clock used to generate HLC timestamps.

## Asynchronous Persister & Synchronizer methods

Please note that some methods in the Persister and Synchronizer APIs are now
asynchronous. Although most implementations of these methods are synchronous,
some (particularly for Postgres-based databases) are no longer so and you are
recommended to await them all.

The stopAutoLoad method, the stopAutoSave method, and the destroy method in the
base Persister interface have been marked asynchronous and return Promises. The
stopSync method in the Synchronizer interface and the destroy method in the
Synchronizer server interfaces should also be considered asynchronous.

---

# v6.0

This major release is about updating dependencies and infrastructure rather than
adding new features.

The most notable changes for users are:

- The package distribution only includes modern ESM packages (both minified and
  non-minified).
- React 19 is now compatible as an optional peer dependency.
- The tools module and TinyBase CLI have been removed.

If you have been using CJS or UMD packages, you will need to update your
bundling strategy for TinyBase (in the same way that you will have had to have
done for React 19, for example) but this change should be compatible with most
packaging tools. If you had been using the library directly a browser, you
should consider the [esm.sh](https://esm.sh/) CDN, as we have for our demos.

As a result of these changes, there have been some additional knock-on effects
to the project and developer infrastructure as a whole. For example:

- The test suite has been updated to use `react-testing-library` instead of
  `react-test-renderer`.
- The React `jsx-runtime` is used for JSX transformations.
- Demos (and CodePen examples) have been updated to use an `importmap` mapping
  the modules to the [esm.sh](https://esm.sh/) CDN.
- ESLint has finally been upgraded to v9.

Note that TinyBase v6.0 adds no new functionality, so you can afford to stay on
v5.4.x for a while if these changes are somehow incompatible for you. However,
all future functionality changes and bug fixes _will_ take effect as v6.x
releases (and probably won't be back-ported to v5.4.x), so you should endeavor
to upgrade as soon as you can.

Please let us know how these changes find you, and please file an issue on
GitHub if you need help adapting to any of them.

---

# v5.4

## Durable Objects synchronization

This release contains a new WebSocket synchronization server that runs on
Cloudflare as a Durable Object.

![Durable Objects](/durable.svg 'Durable Objects')

It's in the new synchronizer-ws-server-durable-object module, and you use it by
extending the WsServerDurableObject class. Use the getWsServerDurableObjectFetch
function for conveniently binding your Cloudflare Worker to your Durable Object:

```js ignore
import {
  WsServerDurableObject,
  getWsServerDurableObjectFetch,
} from 'tinybase/synchronizers/synchronizer-ws-server-durable-object';

export class MyDurableObject extends WsServerDurableObject {}

export default {fetch: getWsServerDurableObjectFetch('MyDurableObjects')};
```

For the above code to work, you'll need to have a Wrangler configuration that
connects the `MyDurableObject` class to the `MyDurableObjects` namespace. In
other words, you'll have something like this in your `wrangler.toml` file:

```toml
[[durable_objects.bindings]]
name = "MyDurableObjects"
class_name = "MyDurableObject"
```

With this you can now easily connect and synchronize clients that are using the
WsSynchronizer synchronizer.

## Durable Objects Persistence

But wait! There's more. Durable Objects also provide a storage mechanism, and
sometimes you want TinyBase data to also be stored on the server (in case all
the current clients disconnect and a new one joins, for example). So this
release of TinyBase also includes a dedicated persister, the
DurableObjectStoragePersister, that also synchronizes the data to the Durable
Object storage layer.

You create it with the createDurableObjectStoragePersister function, and hook it
into the Durable Object by returning it from the createPersister method of your
WsServerDurableObject:

```js ignore
export class MyDurableObject extends WsServerDurableObject {
  createPersister() {
    return createDurableObjectStoragePersister(
      createMergeableStore(),
      this.ctx.storage,
    );
  }
}
```

You can get started quickly with this architecture using the Durable Objects
option in the [`create-tinybase`
tool](https://github.com/tinyplex/create-tinybase).

## Server Reference Implementation

Unrelated to Durable Objects, this release also includes the new
synchronizer-ws-server-simple module that contains a simple server
implementation called WsServerSimple. Without the complications of listeners,
persistence, or statistics, this is more suitable to be used as a reference
implementation for other server environments.

## Architectural Guide

To go with this release, we have added new documentation on ways in which you
can use TinyBase in an app architecture. Check it out in the new Architectural
Options guide.

We've also started a new section of documentation for describing integrations,
of which the Cloudflare Durable Objects guide, of course, is the first new
entry!

---

# v5.3

This release is focussed on a few API improvements and quality-of-life changes.
These include:

## React SSR support

Thanks to contributor [Muhammad Muhajir](https://github.com/muhajirdev) for
ensuring that TinyBase runs in server-side rendering environments!

## In the persisters module...

All Persister objects now expose information about whether they are loading or
saving. To access this Status, use:

- The getStatus method, which will return 0 when it is idle, 1 when it is
  loading, and 2 when it is saving.
- The addStatusListener method, which lets you add a StatusListener function and
  which is called whenever the status changes.

These make it possible to track background load and save activities, so that,
for example, you can show a status-bar spinner of asynchronous persistence
activity.

## In the synchronizers module...

Synchronizers are a sub-class of Persister, so all Synchronizer objects now also
have:

- The getStatus method, which will return 0 when it is idle, 1 when it is
  'loading' (ie inbound syncing), and 2 when it is 'saving' (ie outbound
  syncing).
- The addStatusListener method, which lets you add a StatusListener function and
  which is called whenever the status changes.

## In the ui-react module...

There are corresponding hooks so that you can build these status changes into a
React UI easily:

- The usePersisterStatus hook, which will return the status for an explicitly
  provided, or context-derived Persister.
- The usePersisterStatusListener hook, which lets you add your own
  StatusListener function to a Persister.
- The usePersister hook, which lets you get direct access to a Persister from
  within your UI.

And correspondingly for Synchronizers:

- The useSynchronizerStatus hook, which will return the status for an explicitly
  provided, or context-derived Synchronizer.
- The useSynchronizerStatusListener hook, which lets you add your own
  StatusListener function to a Synchronizer.
- The useSynchronizer hook, which lets you get direct access to a Synchronizer
  from within your UI.

In addition, this module also now includes hooks for injecting objects into the
Provider context scope imperatively, much like the existing useProvideStore
hook:

- The useProvideMetrics hook, which lets you imperatively register Metrics
  objects.
- The useProvideIndexes hook, which lets you register Indexes objects.
- The useProvideRelationships hook, which lets you register Relationships
  objects.
- The useProvideQueries hook, which lets you register Queries objects.
- The useProvideCheckpoints hook, which lets you register Checkpoints objects.
- The useProvidePersister hook, which lets you register Persister objects.
- The useProvideSynchronizer hook, which lets you register Synchronizer objects.

All of these new methods have extensive documentation, each with examples to
show how to use them.

Please provide feedback on this new release on GitHub!

---

# v5.2

This release introduces new Persisters for... PostgreSQL! TinyBase now has two
new Persister modules:

- The persister-postgres module provides the PostgresPersister, which uses the
  excellent [`postgres`](https://github.com/porsager/postgres) module to bind to
  regular PostgreSQL databases, generally on a server.
- The persister-pglite module provides the PglitePersister, which uses the new
  and exciting [`pglite`](https://github.com/electric-sql/pglite) module for
  running PostgreSQL... in a browser!

Conceptually, things behave in the same way as they do for the various SQLite
persisters. Simply use the createPostgresPersister function (or the similar
createPglitePersister function) to persist your TinyBase data:

```js server
import postgres from 'postgres';
import {createPostgresPersister} from 'tinybase/persisters/persister-postgres';

// Create a TinyBase Store.
store.setTables({pets: {fido: {species: 'dog'}}});

// Create a postgres connection and Persister.
const sql = postgres('postgres://localhost:5432/tinybase');
const pgPersister = await createPostgresPersister(store, sql, 'my_tinybase');

// Save Store to the database.
await pgPersister.save();

console.log(await sql`SELECT * FROM my_tinybase;`);
// -> [{_id: '_', store: '[{"pets":{"fido":{"species":"dog"}}},{}]'}]
```

And, as per usual, you can update the database and have TinyBase automatically
reflect those changes:

```js
// If separately the database gets updated...
const json = '[{"pets":{"felix":{"species":"cat"}}},{}]';
await sql`UPDATE my_tinybase SET store = ${json} WHERE _id = '_';`;

// ... then changes are loaded back. Reactive auto-load is also supported!
await pgPersister.load();
console.log(store.getTables());
// -> {pets: {felix: {species: 'cat'}}}

// As always, don't forget to tidy up.
await pgPersister.destroy();
await sql.end();
```

Note that these two Persister objects support both the `json` and `tabular`
modes for saving TinyBase data into the database. See the
DatabasePersisterConfig type for more details. (Note however that, like the
SQLite Persisters, only the `json` mode is supported for MergeableStore
instances, due to their additional CRDT metadata.)

This release also exposes the new createCustomSqlitePersister function and
createCustomPostgreSqlPersister function at the top level of the persister
module. These can be used to build Persister objects against SQLite and
PostgreSQL SDKs (or forks) that are not already included with TinyBase.

## Minor breaking change

It's very unlikely to affect most apps, but also be aware that the persisters
module and synchronizers module are no longer bundled in the 'master' tinybase
module. If you are using them (most likely because you have built a custom
Persister or Synchronizer), you will need to update your imports accordingly to
the standalone `tinybase/persisters` and `tinybase/synchronizers` versions of
them. Apologies.

---

# v5.1

This release lets you persist data on a server using the createWsServer
function. This makes it possible for all clients to disconnect from a path, but,
when they reconnect, for the data to still be present for them to sync with.

This is done by passing in a second argument to the createWsServer function that
creates a Persister instance (for which also need to create or provide a
MergeableStore) for a given path:

```js
import {createFilePersister} from 'tinybase/persisters/persister-file';

const persistingServer = createWsServer(
  new WebSocketServer({port: 8051}),
  (pathId) =>
    createFilePersister(
      createMergeableStore(),
      pathId.replace(/[^a-zA-Z0-9]/g, '-') + '.json',
    ),
);

await persistingServer.destroy();
```

This is a very crude (and not production-safe!) example, but demonstrates a
server that will create a file, based on any path that clients connect to, and
persist data to it. See the createWsServer function documentation for more
details.

This implementation is still experimental so please kick the tires!

There is one small breaking change in this release: the functions for creating
Synchronizer objects can now take optional onSend and onReceive callbacks that
will fire whenever messages pass through the Synchronizer. See, for example, the
createWsSynchronizer function. These are suitable for debugging synchronization
issues in a development environment.

---

# v5.0

We're excited to announce this major release for TinyBase! It includes important
data synchronization functionality and a range of other improvements.

# In Summary

- [The new MergeableStore type](#the-new-mergeableStore-type) wraps your data as
  a Conflict-Free Replicated Data Type (CRDT).
- [The new Synchronizer framework](#the-new-synchronizer-framework) keeps
  multiple instances of data in sync across different media.
- An [improved module folder structure](#improved-module-folder-structure)
  removes common packaging and bundling issues.
- The TinyBase Inspector is now in its own standalone ui-react-inspector module.
- TinyBase now supports only Expo SQLite v14 ([SDK
  51](https://expo.dev/changelog/2024/05-07-sdk-51)) and above.

There are also some small [breaking changes](#breaking-changes-in-v50) that may
affect you (but which should easy to fix if they do).

Let's look at the major functionality in more detail!

## The New MergeableStore Type

A key part of TinyBase v5.0 is the new mergeable-store module, which contains a
subtype of Store - called MergeableStore - that can be merged with another with
deterministic results. The implementation uses an encoded hybrid logical clock
(HLC) to timestamp the changes made so that they can be cleanly merged.

The getMergeableContent method on a MergeableStore is used to get the state of a
store that can be merged into another. The applyMergeableChanges method will let
you apply that to (another) store. The merge method is a convenience function to
bidirectionally merge two stores together:

```js
const localStore1 = createMergeableStore();
const localStore2 = createMergeableStore();

localStore1.setCell('pets', 'fido', 'species', 'dog');
localStore2.setCell('pets', 'felix', 'species', 'cat');

localStore1.merge(localStore2);

console.log(localStore1.getContent());
// -> [{pets: {felix: {species: 'cat'}, fido: {species: 'dog'}}}, {}]

console.log(localStore2.getContent());
// -> [{pets: {felix: {species: 'cat'}, fido: {species: 'dog'}}}, {}]
```

Please read the new Using A MergeableStore guide for more details of how to use
this important new API.

A MergeableStore can be persisted locally, just like a regular Store into file,
local and session storage, and simple SQLite environments such as Expo and
SQLite3. These allow you to save the state of a MergeableStore locally before it
has had the chance to be synchronized online, for example.

Which leads us onto the next important feature in v5.0, allowing you to
synchronize stores between systems...

## The New Synchronizer Framework

The v5.0 release also introduces the new concept of synchronization.
Synchronizer objects implement a negotiation protocol that allows multiple
MergeableStore objects to be merged together. This can be across a network,
using WebSockets, for example:

```js
// On a server machine:
const server = createWsServer(new WebSocketServer({port: 8043}));

// On the first client machine:
const store1 = createMergeableStore();
const synchronizer1 = await createWsSynchronizer(
  store1,
  new WebSocket('ws://localhost:8043'),
);
await synchronizer1.startSync();
store1.setCell('pets', 'fido', 'legs', 4);

// On the second client machine:
const store2 = createMergeableStore();
const synchronizer2 = await createWsSynchronizer(
  store2,
  new WebSocket('ws://localhost:8043'),
);
await synchronizer2.startSync();
store2.setCell('pets', 'felix', 'price', 5);
// ...

console.log(store1.getTables());
// -> {pets: {felix: {price: 5}, fido: {legs: 4}}}
console.log(store2.getTables());
// -> {pets: {felix: {price: 5}, fido: {legs: 4}}}

await synchronizer1.destroy();
await synchronizer2.destroy();
await server.destroy();
```

This release includes three types of Synchronizer:

- The WsSynchronizer uses WebSockets to communicate between different systems as
  shown above.
- The BroadcastChannelSynchronizer uses the browser's BroadcastChannel API to
  communicate between different tabs and workers.
- The LocalSynchronizer demonstrates synchronization in memory on a single local
  system.

Notice that the WsSynchronizer assumes that there exists a server that can
forward requests to other WsSynchronizer systems. This can be created using the
createWsServer function that takes a WebSocketServer as also shown above.

Please read the new Using A Synchronizer guide for more details of how to
synchronize your data.

## Improved Module Folder Structure

We have previously found issues with legacy bundlers and other tools that didn't
fully support the new `exports` field in the module's package.

To mitigate that, the TinyBase distribution now has a top-level folder structure
that fully echoes the import paths, including signifiers for JavaScript
versions, schema support, minification and so on.

Please read the comprehensive Importing TinyBase guide for more details of how
to construct the correct import paths in v5.0.

## Breaking Changes in v5.0

### Module File Structure

If you previously had `/lib/` in your import paths, you should remove it. You
also do not have to explicitly specify whether you need the `cjs` version of
TinyBase - if you are using a `require` rather than an `import`, you will get it
automatically.

The non-minified version of the code is now default and you need to be explicit
when you _want_ minified code. Previously you would add `/debug` to the import
path to get non-minified code, but now you add `/min` to the import path to get
_minified_ code.

### Expo SQLite Persister

Previously the persister-expo-sqlite module supported expo-sqlite v13 and the
persister-expo-sqlite-next module supported their modern 'next' package. In
v5.0, the persister-expo-sqlite module only supports v14 and later, and the
persister-expo-sqlite-next module has been removed.

### The TinyBase Inspector

Previously, the React-based inspector (then known as `StoreInspector`) resided
in the debug version of the ui-react-dom module. It now lives in its own
ui-react-inspector module (so that it can be used against non-debug code) and
has been renamed to Inspector.

Please update your imports and rename the component when used, accordingly. See
the API documentation for details, or the <Inspector /> (React) demo, for
example.

### API Changes

The following changes have been made to the existing TinyBase API for
consistency. These are less common parts of the API but should straightforward
to correct if you are using them.

In the type definitions:

- The GetTransactionChanges and GetTransactionLog types have been removed.
- The TransactionChanges type has been renamed as the Changes type.
- The Changes type now uses `undefined` instead of `null` to indicate a Cell or
  Value that has been deleted or that was not present.
- The TransactionLog type is now an array instead of a JavaScript object.

In the Store interface:

- There is a new getTransactionChanges method and a new getTransactionLog
  method.
- The setTransactionChanges method is renamed as the applyChanges method.
- A DoRollback function no longer gets passed arguments. You can use the
  getTransactionChanges method and getTransactionLog method directly instead.
- Similarly, a TransactionListener function no longer gets passed arguments.

In the persisters module:

- The createCustomPersister function now takes a final optional boolean
  (`supportsMergeableStore`) to indicate that the Persister can support
  MergeableStore as well as Store objects.
- A Persister's load method and startAutoLoad method now take a Content object
  as one parameter, rather than Tables and Values as two.
- If you create a custom Persister, the setPersisted method now receives changes
  made to a Store directly by reference, rather than via a callback. Similarly,
  the PersisterListener you register in your addPersisterListener implementation
  now takes Content and Changes objects directly rather than via a callback.
- The broadcastTransactionChanges method in the persister-partykit-server module
  has been renamed to the broadcastChanges method.

---

# v4.8

This release includes the new persister-powersync module, which provides a
Persister for [PowerSync's SQLite](https://www.powersync.com/) database.

Much like the other SQLite persisters, use it by passing in a PowerSync instance
to the createPowerSyncPersister function; something like:

```js ignore
const powerSync = usePowerSync();

const persister = createPowerSyncPersister(store, powerSync, {
  mode: 'tabular',
  tables: {
    load: {items: {tableId: 'items', rowIdColumnName: 'value'}},
    save: {items: {tableName: 'items', rowIdColumnName: 'value'}},
  },
});
```

A huge thank you to [Benedikt Mueller](https://bndkt.com/)
([@bndkt](https://github.com/bndkt)) for building out this functionality! And
please provide feedback on how this new Persister works for you.

---

# v4.7

This release includes the new persister-libsql module, which provides a
Persister for [Turso's LibSQL](https://turso.tech/libsql) database.

Use the Persister by passing in a reference to the LibSQL client to the
createLibSQLPersister function; something like:

```js ignore
const client = createClient({url: 'file:my.db'});

const persister = createLibSqlPersister(store, client, {
  mode: 'tabular',
  tables: {
    load: {items: {tableId: 'items', rowIdColumnName: 'value'}},
    save: {items: {tableName: 'items', rowIdColumnName: 'value'}},
  },
});
```

This is the first version of this functionality, so please provide feedback on
how it works for you!

---

# v4.6

This release includes the new persister-electric-sql module, which provides a
Persister for [ElectricSQL](https://electric-sql.com/) client databases.

Use the Persister by passing in a reference to the Electric client to the
createElectricSqlPersister function; something like:

```js ignore
const electric = await electrify(connection, schema, config);

const persister = createElectricSqlPersister(store, electric, {
  mode: 'tabular',
  tables: {
    load: {items: {tableId: 'items', rowIdColumnName: 'value'}},
    save: {items: {tableName: 'items', rowIdColumnName: 'value'}},
  },
});
```

This release is accompanied by a [template
project](https://github.com/tinyplex/tinybase-ts-react-electricsql) to get
started quickly with this integration. Enjoy!

---

# v4.5

This release includes the new persister-expo-sqlite-next module, which provides
a Persister for the modern version of Expo's
[SQLite](https://docs.expo.dev/versions/latest/sdk/sqlite) library, designated
'next' as of November 2023. This API should be used if you are installing the
`expo-sqlite/next` module.

Note that TinyBase support for the legacy version of Expo-SQLite (`expo-sqlite`)
is still available in the persister-expo-sqlite module.

NB as of TinyBase v5.0, this is now the default and legacy support has been
removed.

Thank you to Expo for providing this functionality!

---

# v4.4

This relatively straightforward release adds a selection of new listeners to the
Store object, and their respective hooks. These are for listening to changes in
the 'existence' of entities rather than to their value. For example, the
addHasTableListener method will let you listen for the presence (or not) of a
specific table.

The full set of new existence-listening methods and hooks to work with this is
as follows:

| Existence of: | Add Listener            | Hook            | Add Listener Hook       |
| ------------- | ----------------------- | --------------- | ----------------------- |
| Tables        | addHasTablesListener    | useHasTables    | useHasTablesListener    |
| A Table       | addHasTableListener     | useHasTable     | useHasTableListener     |
| A Table Cell  | addHasTableCellListener | useHasTableCell | useHasTableCellListener |
| A Row         | addHasRowListener       | useHasRow       | useHasRowListener       |
| A Cell        | addHasCellListener      | useHasCell      | useHasCellListener      |
| Values        | addHasValuesListener    | useHasValues    | useHasValuesListener    |
| A Value       | addHasValueListener     | useHasValue     | useHasValueListener     |

These methods may become particularly important in future versions of TinyBase
that support `null` as valid Cells and Values.

---

# v4.3

We're excited to announce TinyBase 4.3, which provides an integration with
[PartyKit](https://www.partykit.io/), a cloud-based collaboration provider.

This allows you to enjoy the benefits of both a "local-first" architecture and a
"sharing-first" platform. You can have structured data on the client with fast,
reactive user experiences, but also benefit from cloud-based persistence and
room-based collaboration.

![PartyKit](/partykit.gif 'PartyKit')

This release includes two new modules:

- The persister-partykit-server module provides a server class for coordinating
  clients and persisting Store data to the PartyKit cloud.
- The persister-partykit-client module provides the API to create connections to
  the server and a binding to your Store.

A TinyBase server implementation on PartyKit can be as simple as this:

```js ignore
import {TinyBasePartyKitServer} from 'tinybase/persisters/persister-partykit-server';

export default class extends TinyBasePartyKitServer {}
```

On the client, use the familiar Persister API, passing in a reference to a
PartyKit socket object that's been configured to connect to your server
deployment and named room:

```js ignore
import {createPartyKitPersister} from 'tinybase/persisters/persister-partykit-client';

const persister = createPartyKitPersister(
  store,
  new PartySocket({
    host: 'project-name.my-account.partykit.dev',
    room: 'my-partykit-room',
  }),
);
await persister.startAutoSave();
await persister.startAutoLoad();
```

The load method and (gracefully failing) save method on this Persister use HTTPS
to get or set full copies of the Store to the cloud. However, the auto-save and
auto-load modes use a websocket to transmit subsequent incremental changes in
either direction, making for performant sharing of state between clients.

See and try out this new collaboration functionality in the Todo App v6
(collaboration) demo. This also emphasizes the few changes that need to be made
to an existing app to make it instantly collaborative.

Also try out the
[tinybase-ts-react-partykit](https://github.com/tinyplex/tinybase-ts-react-partykit)
template that gets you up and running with a PartyKit-enabled TinyBase app
extremely quickly.

PartyKit supports retries for clients that go offline, and so the disconnected
user experience is solid, out of the box. Learn more about configuring this
behavior [here](https://docs.partykit.io/reference/partysocket-api/#options).

Note, however, that this release is not yet a full CRDT implementation: there is
no clock synchronization and it is more 'every write wins' than 'last write
wins'. However, since the transmitted updates are at single cell (or value)
granularity, conflicts are minimized. More resilient replication is planned as
this integration matures.

---

# v4.2

This release adds support for persisting TinyBase to a browser's IndexedDB
storage. You'll need to import the new persister-indexed-db module, and call the
createIndexedDbPersister function to create the IndexedDB Persister.

The API is the same as for all the other Persister APIs:

```js
import {createIndexedDbPersister} from 'tinybase/persisters/persister-indexed-db';

store
  .setTable('pets', {fido: {species: 'dog'}})
  .setTable('species', {dog: {price: 5}})
  .setValues({open: true});
const indexedDbPersister = createIndexedDbPersister(store, 'petStore');

await indexedDbPersister.save();
// IndexedDB ->
//   database petStore:
//     objectStore t:
//       object 0:
//         k: "pets"
//         v: {fido: {species: dog}}
//       object 1:
//         k: "species"
//         v: {dog: {price: 5}}
//     objectStore v:
//       object 0:
//         k: "open"
//         v: true

await indexedDbPersister.destroy();
```

Note that it is not possible to reactively detect changes to a browser's
IndexedDB storage. A polling technique is used to load underlying changes if you
choose to 'autoLoad' your data into TinyBase.

This release also upgrades Prettier to v3.0 which has a peer-dependency impact
on the tools module. Please report any issues!

---

# v4.1

This release introduces the new ui-react-dom module. This provides pre-built
components for tabular display of your data in a web application.

![A TinyBase DOM Component](/shots/sortedtableinhtmltable-react-demo.png 'A
TinyBase DOM Component')

## New DOM Components

The following is the list of all the components released in v4.1:

| Component                    | Purpose                                                    |                                                                       |
| ---------------------------- | ---------------------------------------------------------- | --------------------------------------------------------------------- |
| ValuesInHtmlTable            | Renders Values.                                            | [demo](/demos/ui-components-react/valuesinhtmltable-react)            |
| TableInHtmlTable             | Renders a Table.                                           | [demo](/demos/ui-components-react/tableinhtmltable-react)             |
| SortedTableInHtmlTable       | Renders a sorted Table, with optional interactivity.       | [demo](/demos/ui-components-react/sortedtableinhtmltable-react)       |
| SliceInHtmlTable             | Renders a Slice from an Index.                             | [demo](/demos/ui-components-react/sliceinhtmltable-react)             |
| RelationshipInHtmlTable      | Renders the local and remote Tables of a relationship      | [demo](/demos/ui-components-react/relationshipinhtmltable-react)      |
| ResultTableInHtmlTable       | Renders a ResultTable.                                     | [demo](/demos/ui-components-react/resulttableinhtmltable-react)       |
| ResultSortedTableInHtmlTable | Renders a sorted ResultTable, with optional interactivity. | [demo](/demos/ui-components-react/resultsortedtableinhtmltable-react) |
| EditableCellView             | Renders a Cell and lets you change its type and value.     | [demo](/demos/ui-components-react/editablecellview-react)             |
| EditableValueView            | Renders a Value and lets you change its type and value.    | [demo](/demos/ui-components-react/editablevalueview-react)            |

These pre-built components are showcased in the UI Components (React) demos.
Using them should be very familiar if you have used the more abstract ui-react
module:

```jsx
import {SortedTableInHtmlTable} from 'tinybase/ui-react-dom';

const App = ({store}) => (
  <SortedTableInHtmlTable tableId="pets" cellId="species" store={store} />
);

store.setTables({
  pets: {
    fido: {species: 'dog'},
    felix: {species: 'cat'},
  },
});
root.render(<App store={store} />); // !act

console.log(app.innerHTML);
// ->
`
<table>
 <thead>
   <tr><th>Id</th><th class="sorted ascending">↑ species</th></tr>
 </thead>
 <tbody>
   <tr><th title="felix">felix</th><td>cat</td></tr>
   <tr><th title="fido">fido</th><td>dog</td></tr>
 </tbody>
</table>
`;

root.unmount(); // !act
```

The EditableCellView component and EditableValueView component are interactive
input controls for updating Cell and Value content respectively. You can
generally use them across your table views by adding the `editable` prop to your
table component.

## The new Inspector

![Inspector](/shots/inspector-react-demo.png 'Inspector')

The new Inspector component allows you to view, understand, and edit the content
of a Store in a debug web environment. Try it out in most of the demos on the
site, including the Movie Database demo, pictured. This requires a debug build
of the new ui-react-dom module, which is now also included in the UMD
distribution.

Also in this release, the getResultTableCellIds method and
addResultTableCellIdsListener method have been added to the Queries object. The
equivalent useResultTableCellIds hook and useResultTableCellIdsListener hook
have also been added to ui-react module. A number of other minor React hooks
have been added to support the components above.

Demos have been updated to demonstrate the ui-react-dom module and the Inspector
component where appropriate.

(NB: Previous to v5.0, this component was called `StoreInspector`.)

---

# v4.0

This major release provides Persister modules that connect TinyBase to SQLite
databases (in both browser and server contexts), and CRDT frameworks that can
provide synchronization and local-first reconciliation:

| Module                   | Function                    | Storage                                                                            |
| ------------------------ | --------------------------- | ---------------------------------------------------------------------------------- |
| persister-sqlite3        | createSqlite3Persister      | SQLite in Node, via [sqlite3](https://github.com/TryGhost/node-sqlite3)            |
| persister-sqlite-wasm    | createSqliteWasmPersister   | SQLite in a browser, via [sqlite-wasm](https://github.com/tomayac/sqlite-wasm)     |
| persister-cr-sqlite-wasm | createCrSqliteWasmPersister | SQLite CRDTs, via [cr-sqlite-wasm](https://github.com/vlcn-io/cr-sqlite)           |
| persister-yjs            | createYjsPersister          | Yjs CRDTs, via [yjs](https://github.com/yjs/yjs)                                   |
| persister-automerge      | createSqliteWasmPersister   | Automerge CRDTs, via [automerge-repo](https://github.com/automerge/automerge-repo) |

See the Database Persistence guide for details on how to work with SQLite
databases, and the Synchronizing Data guide for more complex synchronization
with the CRDT frameworks.

## SQLite databases

You can persist Store data to a database with either a JSON serialization or
tabular mapping. (See the DatabasePersisterConfig documentation for more
details).

For example, this creates a Persister object and saves and loads the Store to
and from a local SQLite database. It uses an explicit tabular one-to-one mapping
for the 'pets' table:

```js
store.setTables({pets: {fido: {species: 'dog'}}});

db = new sqlite3.oo1.DB(':memory:', 'c');
const sqlitePersister = createSqliteWasmPersister(store, sqlite3, db, {
  mode: 'tabular',
  tables: {load: {pets: 'pets'}, save: {pets: 'pets'}},
});

await sqlitePersister.save();
console.log(db.exec('SELECT * FROM pets;', {rowMode: 'object'}));
// -> [{_id: 'fido', species: 'dog'}]

db.exec(`INSERT INTO pets (_id, species) VALUES ('felix', 'cat')`);
await sqlitePersister.load();
console.log(store.getTables());
// -> {pets: {fido: {species: 'dog'}, felix: {species: 'cat'}}}

await sqlitePersister.destroy();
```

## CRDT Frameworks

CRDTs allow complex reconciliation and synchronization between clients. Yjs and
Automerge are two popular examples. The API should be familiar! The following
will persist a TinyBase Store to a Yjs document:

```js
import {createYjsPersister} from 'tinybase/persisters/persister-yjs';
import {Doc} from 'yjs';

store.setTables({pets: {fido: {species: 'dog'}}});

const doc = new Doc();
const yJsPersister = createYjsPersister(store, doc);

await yJsPersister.save();
// Store will be saved to the document.
console.log(doc.toJSON());
// -> {tinybase: {t: {pets: {fido: {species: 'dog'}}}, v: {}}}
await yJsPersister.destroy();
```

The following is the equivalent for an Automerge document that will sync over
the broadcast channel:

```js
import {Repo} from '@automerge/automerge-repo';
import {BroadcastChannelNetworkAdapter} from '@automerge/automerge-repo-network-broadcastchannel';
import {createAutomergePersister} from 'tinybase/persisters/persister-automerge';

const docHandler = new Repo({
  network: [new BroadcastChannelNetworkAdapter()],
}).create();
const automergePersister = createAutomergePersister(store, docHandler);

await automergePersister.save();
// Store will be saved to the document.
console.log(docHandler.doc());
// -> {tinybase: {t: {pets: {fido: {species: 'dog'}}}, v: {}}}
await automergePersister.destroy();

store.delTables();
```

## New methods

There are three new methods on the Store object. The getContent method lets you
get the Store's Tables and Values in one call. The corresponding setContent
method lets you set them simultaneously.

The new setTransactionChanges method lets you replay TransactionChanges
(received at the end of a transaction via listeners) into a Store, allowing you
to take changes from one Store and apply them to another.

Persisters now provide a schedule method that lets you queue up asynchronous
tasks, such as when persisting data that requires complex sequences of actions.

## Breaking changes

The way that data is provided to the DoRollback and TransactionListener
callbacks at the end of a transaction has changed. Although previously they
directly received content about changed Cell and Value content, they now receive
functions that they can choose to call to receive that same data. This has a
performance improvement, and your callback or listener can choose between
concise TransactionChanges or more verbose TransactionLog structures for that
data.

If you have build a custom persister, you will need to update your
implementation. Most notably, the `setPersisted` function parameter is provided
with a `getContent` function to get the content from the Store itself, rather
than being passed pre-serialized JSON. It also receives information about the
changes made during a transaction. The `getPersisted` function must return the
content (or nothing) rather than JSON. `startListeningToPersisted` has been
renamed `addPersisterListener`, and `stopListeningToPersisted` has been renamed
`delPersisterListener`.

---

# v3.3

This release allows you to track the Cell Ids used across a whole Table,
regardless of which Row they are in.

In a Table (particularly in a Store without a TablesSchema), different Rows can
use different Cells. Consider this Store, where each pet has a different set of
Cell Ids:

```js
store.setTable('pets', {
  fido: {species: 'dog'},
  felix: {species: 'cat', friendly: true},
  cujo: {legs: 4},
});
```

Prior to v3.3, you could only get the Cell Ids used in each Row at a time (with
the getCellIds method). But you can now use the getTableCellIds method to get
the union of all the Cell Ids used across the Table:

```js
console.log(store.getCellIds('pets', 'fido')); // previously available
// -> ['species']

console.log(store.getTableCellIds('pets')); //    new in v3.3
// -> ['species', 'friendly', 'legs']
```

You can register a listener to track the Cell Ids used across a Table with the
new addTableCellIdsListener method. Use cases for this might include knowing
which headers to render when displaying a sparse Table in a user interface, or
synchronizing data with relational or column-oriented database system.

There is also a corresponding useTableCellIds hook in the optional ui-react
module for accessing these Ids reactively, and a useTableCellIdsListener hook
for more advanced purposes.

Note that the bookkeeping behind these new accessors and listeners is efficient
and should not be slowed by the number of Rows in the Table.

This release also passes a getIdChanges function to every Id-related listener
that, when called, returns information about the Id changes, both additions and
removals, during a transaction. See the TableIdsListener type, for example.

```js
let listenerId = store.addRowIdsListener(
  'pets',
  (store, tableId, getIdChanges) => {
    console.log(getIdChanges());
  },
);

store.setRow('pets', 'lowly', {species: 'worm'});
// -> {lowly: 1}

store.delRow('pets', 'felix');
// -> {felix: -1}

store.delListener(listenerId).delTables();
```

---

# v3.2

This release lets you add a listener to the start of a transaction, and detect
that a set of changes are about to be made to a Store.

To use this, call the addStartTransactionListener method on your Store. The
listener you add can itself mutate the data in the Store.

From this release onwards, listeners added with the existing
addWillFinishTransactionListener method are also able to mutate data.
Transactions added with the existing addDidFinishTransactionListener method
_cannot_ mutate data.

```js
const startListenerId = store.addStartTransactionListener(() => {
  console.log('Start transaction');
  console.log(store.getTables());
  // Can mutate data
});

const willFinishListenerId = store.addWillFinishTransactionListener(() => {
  console.log('Will finish transaction');
  console.log(store.getTables());
  // Can mutate data
});

const didFinishListenerId = store.addDidFinishTransactionListener(() => {
  console.log('Did finish transaction');
  console.log(store.getTables());
  // Cannot mutate data
});

store.setTable('pets', {fido: {species: 'dog'}});
// -> 'Start transaction'
// -> {}
// -> 'Will finish transaction'
// -> {pets: {fido: {species: 'dog'}}}
// -> 'Did finish transaction'
// -> {pets: {fido: {species: 'dog'}}}

store
  .delListener(startListenerId)
  .delListener(willFinishListenerId)
  .delListener(didFinishListenerId);

store.delTables();
```

This release also fixes a bug where using the explicit startTransaction method
_inside_ another listener could create infinite recursion.

---

# v3.1

This new release adds a powerful schema-based type system to TinyBase.

If you define the shape and structure of your data with a TablesSchema or
ValuesSchema, you can benefit from an enhanced developer experience when
operating on it. For example:

```ts ignore
// Import the 'with-schemas' definition:
import {createStore} from 'tinybase/with-schemas';

// Set a schema for a new Store:
const store = createStore().setValuesSchema({
  employees: {type: 'number'},
  open: {type: 'boolean', default: false},
});

// Benefit from inline TypeScript errors.
store.setValues({employees: 3}); //                      OK
store.setValues({employees: true}); //                   TypeScript error
store.setValues({employees: 3, website: 'pets.com'}); // TypeScript error
```

The schema-based typing is used comprehensively throughout every module - from
the core Store interface all the way through to the ui-react module. See the new
Schema-Based Typing guide for instructions on how to use it.

This now means that there are _three_ progressive ways to use TypeScript with
TinyBase:

- Basic Type Support (since v1.0)
- Schema-based Typing (since v3.1)
- ORM-like type definitions (since v2.2)

These are each described in the new TinyBase And TypeScript guide.

Also in v3.1, the ORM-like type definition generation in the tools module has
been extended to emit ui-react module definitions.

Finally, v3.1.1 adds a `reuseRowIds` parameter to the addRow method and the
useAddRowCallback hook. It defaults to `true`, for backwards compatibility, but
if set to `false`, new Row Ids will not be reused unless the whole Table is
deleted.

---

# v3.0

This major new release adds key/value store functionality to TinyBase. Alongside
existing tabular data, it allows you to get, set, and listen to, individual
Value items, each with a unique Id.

```js
store.setValues({employees: 3, open: true});
console.log(store.getValues());
// -> {employees: 3, open: true}

listenerId = store.addValueListener(
  null,
  (store, valueId, newValue, oldValue) => {
    console.log(`Value '${valueId}' changed from ${oldValue} to ${newValue}`);
  },
);

store.setValue('employees', 4);
// -> "Value 'employees' changed from 3 to 4"

store.delListener(listenerId).delValues();
```

Guides and documentation have been fully updated, and certain demos - such as
the Todo App v2 (indexes) demo, and the Countries demo - have been updated to
use this new functionality.

If you use the optional ui-react module with TinyBase, v3.0 now uses and expects
React v18.

In terms of core API changes in v3.0, there are some minor breaking changes (see
below), but the majority of the alterations are additions.

The Store object gains the following:

- The setValues method, setPartialValues method, and setValue method, to set
  keyed value data into the Store.
- The getValues method, getValueIds method, and getValue method, to get keyed
  value data out of the Store.
- The delValues method and delValue method for removing keyed value data.
- The addValuesListener method, addValueIdsListener method, addValueListener
  method, and addInvalidValueListener method, for listening to changes to keyed
  value data.
- The hasValues method, hasValue method, and forEachValue method, for existence
  and enumeration purposes.
- The getTablesJson method, getValuesJson method, setTablesJson method, and
  setValuesJson method, for reading and writing tabular and keyed value data to
  and from a JSON string. Also see below.
- The getTablesSchemaJson method, getValuesSchemaJson method, setTablesSchema
  method, setValuesSchema method, delTablesSchema method, and delValuesSchema
  method, for reading and writing tabular and keyed value schemas for the Store.
  Also see below.

The following types have been added to the store module:

- Values, Value, and ValueOrUndefined, representing keyed value data in a Store.
- ValueListener and InvalidValueListener, to describe functions used to listen
  to (valid or invalid) changes to a Value.
- ValuesSchema and ValueSchema, to describe the keyed Values that can be set in
  a Store and their types.
- ValueCallback, MapValue, ChangedValues, and InvalidValues, which also
  correspond to their 'Cell' equivalents.

Additionally:

- The persisters' load method and startAutoLoad method take an optional
  `initialValues` parameter for setting Values when a persisted Store is
  bootstrapped.
- The Checkpoints module will undo and redo changes to keyed values in the same
  way they do for tabular data.
- The tools module provides a getStoreValuesSchema method for inferring
  value-based schemas. The getStoreApi method and getPrettyStoreApi method now
  also provides an ORM-like code-generated API for schematized key values.

All attempts have been made to provide backwards compatibility and/or easy
upgrade paths.

In previous versions, getJson method would get a JSON serialization of the
Store's tabular data. That functionality is now provided by the getTablesJson
method, and the getJson method instead now returns a two-part array containing
the tabular data and the keyed value data.

Similarly, the getSchemaJson method used to return the tabular schema, now
provided by the getTablesSchemaJson method. The getSchemaJson method instead now
returns a two-part array of tabular schema and the keyed value schema.

The setJson method used to take a serialization of just the tabular data object.
That's now provided by the setTablesJson method, and the setJson method instead
expects a two-part array containing the tabular data and the keyed value data
(as emitted by the getJson method). However, for backwards compatibility, if the
setJson method is passed an object, it _will_ set the tabular data, as it did
prior to v3.0.

Along similar lines, the setSchema method's previous behavior is now provided by
the setTablesSchema method. The setSchema method now takes two arguments, the
second of which is optional, also aiding backward compatibility. The delSchema
method removes both types of schema.

---

# v2.2

Note: The tools module has been removed in TinyBase v6.0.

This release includes a new tools module. These tools are not intended for
production use, but are instead to be used as part of your engineering workflow
to perform tasks like generating APIs from schemas, or schemas from data. For
example:

```js ignore
import {createTools} from 'tinybase/tools';

store.setTable('pets', {
  fido: {species: 'dog'},
  felix: {species: 'cat'},
  cujo: {species: 'dog'},
});

const tools = createTools(store);
const [dTs, ts] = tools.getStoreApi('shop');
```

This will generate two files:

```js ignore
// -- shop.d.ts --
/* Represents the 'pets' Table. */
export type PetsTable = {[rowId: Id]: PetsRow};
/* Represents a Row when getting the content of the 'pets' Table. */
export type PetsRow = {species: string};
//...

// -- shop.ts --
export const createShop: typeof createShopDecl = () => {
  //...
};
```

This release includes a new `tinybase` CLI tool which allows you to generate
Typescript definition and implementation files direct from a schema file:

```bash
npx tinybase getStoreApi schema.json shop api

    Definition: [...]/api/shop.d.ts
Implementation: [...]/api/shop.ts
```

Finally, the tools module also provides ways to track the overall size and
structure of a Store for use while debugging.

---

# v2.1

This release allows you to create indexes where a single Row Id can exist in
multiple slices. You can utilize this to build simple keyword searches, for
example.

Simply provide a custom getSliceIdOrIds function in the setIndexDefinition
method that returns an array of Slice Ids, rather than a single Id:

```js
import {createIndexes} from 'tinybase';

store.setTable('pets', {
  fido: {species: 'dog'},
  felix: {species: 'cat'},
  rex: {species: 'dog'},
});

const indexes = createIndexes(store);
indexes.setIndexDefinition('containsLetter', 'pets', (_, rowId) =>
  rowId.split(''),
);

console.log(indexes.getSliceIds('containsLetter'));
// -> ['f', 'i', 'd', 'o', 'e', 'l', 'x', 'r']
console.log(indexes.getSliceRowIds('containsLetter', 'i'));
// -> ['fido', 'felix']
console.log(indexes.getSliceRowIds('containsLetter', 'x'));
// -> ['felix', 'rex']
```

This functionality is showcased in the Word Frequencies demo if you would like
to see it in action.

---

# v2.0

**Announcing the next major version of TinyBase 2.0!** This is an exciting
release that evolves TinyBase towards becoming a reactive, relational data
store, complete with querying, sorting, and pagination. Here are a few of the
highlights...

## Query Engine

The [flagship feature](/guides/making-queries/using-queries/) of this release is
the new queries module. This allows you to build expressive queries against your
data with a SQL-adjacent API that we've cheekily called
[TinyQL](/guides/making-queries/tinyql/). The query engine lets you select,
join, filter, group, sort and paginate data. And of course, it's all reactive!

The best way to see the power of this new engine is with the two new demos we've
included this release:

![Car Analysis demo screenshot](/shots/car-analysis-demo.png)

The Car Analysis demo showcases the analytical query capabilities of TinyBase
v2.0, grouping and sorting dimensional data for lightweight analytical usage,
graphing, and tabular display. _[Try this demo here](/demos/car-analysis/)._

![Movie Database demo screenshot](/shots/movie-database-demo.png)

The Movie Database demo showcases the relational query capabilities of TinyBase
v2.0, joining together information about movies, directors, and actors from
across multiple source tables. _[Try this demo here](/demos/movie-database/)._

## Sorting and Pagination

To complement the query engine, you can now sort and paginate Row Ids. This
makes it very easy to build grid-like user interfaces (also shown in the demos
above). To achieve this, the Store now includes the getSortedRowIds method (and
the addSortedRowIdsListener method for reactivity), and the Queries object
includes the equivalent getResultSortedRowIds method and
addResultSortedRowIdsListener method.

These are also exposed in the optional ui-react module via the useSortedRowIds
hook, the useResultSortedRowIds hook, the SortedTableView component and the
ResultSortedTableView component, and so on.

## Queries in the ui-react module

The v2.0 query functionality is fully supported by the ui-react module (to match
support for Store, Metrics, Indexes, and Relationship objects). The
useCreateQueries hook memoizes the creation of app- or component-wide Query
objects; and the useResultTable hook, useResultRow hook, useResultCell hook (and
so on) let you bind you component to the results of a query.

This is, of course, supplemented with higher-level components: the
ResultTableView component, the ResultRowView component, the ResultCellView
component, and so on. See the Building A UI With Queries guide for more details.

## It's a big release!

Thank you for all your support as we brought this important new release to life,
and we hope you enjoy using it as much as we did building it. Please provide
feedback via [GitHub](https://github.com/tinyplex/tinybase),
[Bluesky](https://bsky.app/profile/tinybase.bsky.social), and
[X](https://x.com/tinybasejs)!

---

# v1.3

Adds support for explicit transaction start and finish methods, as well as
listeners for transactions finishing.

The startTransaction method and finishTransaction method allow you to explicitly
enclose a transaction that will make multiple mutations to the Store, buffering
all calls to the relevant listeners until it completes when you call the
finishTransaction method.

Unlike the transaction method, this approach is useful when you have a more
'open-ended' transaction, such as one containing mutations triggered from other
events that are asynchronous or not occurring inline to your code. You must
remember to also call the finishTransaction method explicitly when the
transaction is started with the startTransaction method, of course.

```js
store.setTables({pets: {fido: {species: 'dog'}}});
store.addRowListener('pets', 'fido', () => console.log('Fido changed'));

store.startTransaction();
store.setCell('pets', 'fido', 'color', 'brown');
store.setCell('pets', 'fido', 'sold', true);
store.finishTransaction();
// -> 'Fido changed'
```

In addition, see the addWillFinishTransactionListener method and the
addDidFinishTransactionListener method for details around listening to
transactions completing.

Together, this release allows stores to couple their transaction life-cycles
together, which we need for the query engine.

Note: this API was updated to be more comprehensive in v4.0.

---

# v1.2

This adds a way to revert transactions if they have not met certain conditions.

When using the transaction method, you can provide an optional `doRollback`
callback which should return true if you want to revert the whole transaction at
its conclusion.

The callback is provided with two objects, `changedCells` and `invalidCells`,
which list all the net changes and invalid attempts at changes that were made
during the transaction. You will most likely use the contents of those objects
to decide whether the transaction should be rolled back.

Note: this API was updated to be more comprehensive in v4.0.

---

# v1.1

This release allows you to listen to invalid data being added to a Store,
allowing you to gracefully handle errors, rather than them failing silently.

There is a new listener type InvalidCellListener and a addInvalidCellListener
method in the Store interface.

These allow you to keep track of failed attempts to update the Store with
invalid Cell data. These listeners can also be mutators, allowing you to address
any failed writes programmatically.

For more information, please see the addInvalidCellListener method
documentation. In particular, this explains how this listener behaves for a
Store with a TablesSchema.
