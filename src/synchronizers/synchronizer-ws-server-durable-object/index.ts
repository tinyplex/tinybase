import {DurableObject} from 'cloudflare:workers';
import type {Id, IdOrNull, Ids} from '../../@types/common/index.d.ts';
import type {
  MergeableChanges,
  MergeableStore,
} from '../../@types/mergeable-store/index.d.ts';
import type {Persister, Persists} from '../../@types/persisters/index.d.ts';
import type {
  CellOrUndefined,
  IdAddedOrRemoved,
  ValueOrUndefined,
} from '../../@types/store/index.d.ts';
import type {Receive} from '../../@types/synchronizers/index.d.ts';
import type {ClientAccess} from '../../@types/synchronizers/synchronizer-ws-server/index.d.ts';
import {arrayFilter, arrayForEach, arrayMap} from '../../common/array.ts';
import {
  ERROR_SYNC_UNAUTHORIZED,
  errorNew,
  tryCatch,
  tryCatchSync,
} from '../../common/error.ts';
import {weakMapNew} from '../../common/map.ts';
import {objValues} from '../../common/obj.ts';
import {
  ifNotUndefined,
  isEmpty,
  isNull,
  isUndefined,
  noop,
  size,
} from '../../common/other.ts';
import {EMPTY_STRING, strMatch} from '../../common/strings.ts';
import {createMergeableStore} from '../../mergeable-store/index.ts';
import {createCustomPersister} from '../../persisters/common/create.ts';
import {
  type PayloadDecoder,
  createHelloPayload,
  createInvalidPayloadHandler,
  createPayloadDecoder,
  createPayloadReceiver,
  createPayloads,
  createRawPayload,
  createServerChangesReceiver,
  getTransactionId,
  ifPayloadValid,
  isClientIdValid,
} from '../common.ts';
import {createCustomSynchronizer} from '../index.ts';

const PATH_REGEX = /\/([^?]*)/;
const SERVER_CLIENT_ID = 'S';
const CONTENT_DIFF = 3;
const WEB_SOCKET_OPEN = 1;
const WRITABLE: ClientAccess = {};

const getPathId = (request: Request): Id =>
  strMatch(new URL(request.url).pathname, PATH_REGEX)?.[1] ?? EMPTY_STRING;

const getClientId = (request: Request): Id | null =>
  request.headers.get('upgrade')?.toLowerCase() == 'websocket'
    ? request.headers.get('sec-websocket-key')
    : null;

const createResponse = (
  status: number,
  webSocket: WebSocket | null = null,
  body: string | null = null,
): Response => new Response(body, {status, webSocket});

const createUpgradeRequiredResponse = (): Response =>
  createResponse(426, null, 'Upgrade required');

export class WsServerDurableObject<Env = unknown>
  extends DurableObject<Env>
  implements DurableObject<Env>
{
  // @ts-expect-error See blockConcurrencyWhile
  #serverClientSend: (payload: string) => void;
  #persister?: Persister<Persists.MergeableStoreOnly>;
  #payloadDecoders = weakMapNew<WebSocket, PayloadDecoder>();
  // When a subclass authorizes clients, the MergeableStore becomes the only
  // peer that its clients synchronize with, so that everything they read and
  // write passes through it.
  #hub: boolean;
  #getChangesForClient?: (
    clientId: Id,
    changes: MergeableChanges,
  ) => MergeableChanges;
  #forgetClient?: (clientId: Id) => void;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    const prototype = WsServerDurableObject.prototype;
    this.#hub =
      this.authorize !== prototype.authorize ||
      this.canWriteCell !== prototype.canWriteCell ||
      this.canWriteValue !== prototype.canWriteValue;
    this.ctx.blockConcurrencyWhile(
      async () =>
        await ifNotUndefined(
          (await this.createPersister()) ??
            (this.#hub
              ? (createCustomPersister(
                  createMergeableStore(),
                  async () => undefined,
                  async () => {},
                  noop,
                  noop,
                  (error) => this.onIgnoredError(error),
                  2, // MergeableStoreOnly
                ) as Persister<Persists.MergeableStoreOnly>)
              : undefined),
          async (persister) => {
            this.#persister = persister;
            const requestTimeoutSeconds = this.getRequestTimeoutSeconds();
            const store = persister.getStore() as MergeableStore;
            const [receiveChanges, getChangesForClient, forgetClient] = this
              .#hub
              ? createServerChangesReceiver(
                  store,
                  (clientId) => this.#getClientAccess(clientId),
                  (tableId, rowId, cellId, cell, context) =>
                    this.canWriteCell(
                      this.getPathId(),
                      tableId,
                      rowId,
                      cellId,
                      cell,
                      context,
                    ),
                  (valueId, value, context) =>
                    this.canWriteValue(
                      this.getPathId(),
                      valueId,
                      value,
                      context,
                    ),
                  (fromClientId, changes) =>
                    this.#sendChangesToClients(
                      changes,
                      getTransactionId(),
                      fromClientId,
                    ),
                  (clientId, changes) =>
                    ifNotUndefined(
                      this.#getOpenClients(clientId)[0],
                      (client) =>
                        this.#sendPayloadsToClient(
                          client,
                          this.#getChangesPayloads(changes, getTransactionId()),
                        ),
                    ),
                )
              : [];
            this.#getChangesForClient = getChangesForClient;
            this.#forgetClient = forgetClient;
            const synchronizer = createCustomSynchronizer(
              store,
              (toClientId, requestId, message, body) =>
                this.#hub && message == CONTENT_DIFF && isNull(toClientId)
                  ? this.#sendChangesToClients(body, requestId)
                  : arrayForEach(
                      createPayloads(
                        toClientId,
                        requestId,
                        message,
                        body,
                        this.getFragmentSize(),
                      ),
                      (payload) =>
                        this.#handleMessage(SERVER_CLIENT_ID, payload),
                    ),
              (receive: Receive) =>
                (this.#serverClientSend = createPayloadReceiver(
                  receive,
                  requestTimeoutSeconds,
                )[0]),
              noop,
              requestTimeoutSeconds,
              undefined,
              undefined,
              undefined,
              undefined,
              undefined,
              receiveChanges,
              1,
            );
            await persister.load();
            await persister.startAutoSave();
            // This must finish before any event arrives, since the message that
            // wakes a hibernated Durable Object would otherwise be ignored. It
            // does not wait for any itself, since this is a server.
            await synchronizer.startSync();
          },
        ),
    );
  }

  fetch(request: Request): Response | Promise<Response> {
    const pathId = getPathId(request);
    return ifNotUndefined(
      getClientId(request) ?? undefined,
      (clientId) => {
        // An Id that is also that of the path is not a usable one, since a
        // WebSocket cannot have the same tag twice.
        const isUsable = isClientIdValid(clientId) && clientId != pathId;
        // The Id is refused if it is not a usable one, or if it is already
        // taken here: two connections must never share one, since a client's
        // access is found by its Id.
        const accept = (access: ClientAccess | undefined): Response => {
          if (
            isUndefined(access) ||
            !isUsable ||
            !isEmpty(this.#getClients(clientId))
          ) {
            const error = errorNew(ERROR_SYNC_UNAUTHORIZED, pathId);
            this.onIgnoredError(error);
            return createResponse(403, null, error.message);
          }
          const [webSocket, client] = objValues(new WebSocketPair());
          if (isEmpty(this.#getClients())) {
            this.onPathId(pathId, 1);
          }
          this.ctx.acceptWebSocket(client, [clientId, pathId]);
          if (this.#hub) {
            client.serializeAttachment(access);
          }
          this.onClientId(pathId, clientId, 1);
          client.send(createHelloPayload());
          return createResponse(101, webSocket);
        };
        if (this.#hub && isUsable) {
          return (async () => {
            let access: ClientAccess | undefined;
            await tryCatch(
              async () => (access = await this.authorize(pathId, request)),
              (error) => this.onIgnoredError(error),
            );
            return accept(access);
          })();
        }
        return accept(WRITABLE);
      },
      createUpgradeRequiredResponse,
    ) as Response | Promise<Response>;
  }

  webSocketMessage(client: WebSocket, message: ArrayBuffer | string) {
    // A client can still send things once the server has closed its WebSocket,
    // but none of them are used.
    if (client.readyState != WEB_SOCKET_OPEN) {
      return;
    }
    ifNotUndefined(this.ctx.getTags(client)[0], (clientId) => {
      let decode = this.#payloadDecoders.get(client);
      if (!decode) {
        decode = createPayloadDecoder(
          (toClientId, remainders) =>
            arrayForEach(remainders, (remainder) =>
              this.#handleMessage(
                clientId,
                createRawPayload(toClientId, remainder),
                client,
              ),
            ),
          this.getRequestTimeoutSeconds(),
          createInvalidPayloadHandler(client, (error) =>
            this.onIgnoredError(error),
          ),
        );
        this.#payloadDecoders.set(client, decode);
      }
      decode[0](message.toString());
    });
  }

  webSocketClose(client: WebSocket) {
    this.#payloadDecoders.get(client)?.[1]();
    this.#payloadDecoders.delete(client);
    const [clientId, pathId] = this.ctx.getTags(client);
    this.#forgetClient?.(clientId);
    this.onClientId(pathId, clientId, -1);
    if (size(this.#getClients()) == 1) {
      this.onPathId(pathId, -1);
    }
  }

  // --

  #handleMessage(fromClientId: Id, message: string, fromClient?: WebSocket) {
    ifPayloadValid(message.toString(), (toClientId, remainder) => {
      const forwardedPayload = createRawPayload(fromClientId, remainder);
      this.onMessage(fromClientId, toClientId, remainder);
      // Only a message with no client WebSocket behind it is the server's
      // own, whatever Id it claims.
      if (this.#hub && fromClient) {
        if (toClientId == EMPTY_STRING || toClientId == SERVER_CLIENT_ID) {
          this.#serverClientSend?.(forwardedPayload);
        }
      } else if (toClientId == EMPTY_STRING) {
        if (fromClient) {
          this.#serverClientSend?.(forwardedPayload);
        }
        arrayForEach(this.#getOpenClients(), (otherClient) => {
          if (otherClient != fromClient) {
            this.#sendPayloadsToClient(otherClient, [forwardedPayload]);
          }
        });
      } else if (toClientId == SERVER_CLIENT_ID) {
        this.#serverClientSend?.(forwardedPayload);
      } else if (toClientId != fromClientId) {
        ifNotUndefined(this.#getOpenClients(toClientId)[0], (client) =>
          this.#sendPayloadsToClient(client, [forwardedPayload]),
        );
      }
    });
  }

  // A WebSocket is tagged with the Ids of both its client and its path. So one
  // that is found by its client's Id must not be another whose path has it.
  #getClients(clientId?: Id) {
    return arrayFilter(
      this.ctx.getWebSockets(clientId),
      (client) =>
        isUndefined(clientId) || this.ctx.getTags(client)[0] == clientId,
    );
  }

  // Once the server closes a WebSocket, it is still listed until its client
  // answers, which it may never do. Until then, its Id is still taken, but it
  // can be sent nothing, and has no access if clients are authorized.
  #getOpenClients(clientId?: Id) {
    return arrayFilter(
      this.#getClients(clientId),
      ({readyState}) => readyState == WEB_SOCKET_OPEN,
    );
  }

  // Only if clients are authorized is their access kept with their WebSocket.
  #getClientAccess(clientId: Id): ClientAccess | undefined {
    return ifNotUndefined(this.#getOpenClients(clientId)[0], (client) =>
      this.#hub ? (client.deserializeAttachment() ?? undefined) : WRITABLE,
    ) as ClientAccess | undefined;
  }

  #getChangesPayloads(
    changes: MergeableChanges,
    requestId: IdOrNull,
  ): string[] {
    return createPayloads(
      SERVER_CLIENT_ID,
      requestId,
      CONTENT_DIFF,
      changes,
      this.getFragmentSize(),
    );
  }

  // Failing to send to one client must not stop the others being sent to.
  #sendPayloadsToClient(client: WebSocket, payloads: string[]) {
    tryCatchSync(
      () => arrayForEach(payloads, (payload) => client.send(payload)),
      (error) => this.onIgnoredError(error),
    );
  }

  // Each client is sent the changes as they need to be stamped for it, which
  // is as they are (and so serialized just once) unless it has had a write
  // refused.
  #sendChangesToClients(
    changes: MergeableChanges,
    requestId: IdOrNull,
    exceptClientId?: Id,
  ) {
    let payloads: string[] | undefined;
    arrayForEach(this.#getOpenClients(), (client) => {
      const clientId = this.ctx.getTags(client)[0];
      if (clientId != exceptClientId) {
        const clientChanges = this.#getChangesForClient!(clientId, changes);
        this.#sendPayloadsToClient(
          client,
          clientChanges === changes
            ? (payloads ??= this.#getChangesPayloads(changes, requestId))
            : this.#getChangesPayloads(clientChanges, requestId),
        );
      }
    });
  }

  // --

  createPersister():
    | Persister<Persists.MergeableStoreOnly>
    | Promise<Persister<Persists.MergeableStoreOnly>>
    | undefined {
    return undefined;
  }

  getPersister(): Persister<Persists.MergeableStoreOnly> | undefined {
    return this.#persister;
  }

  getPathId(): Id {
    return (
      ifNotUndefined(
        this.#getClients()[0],
        (client) => this.ctx.getTags(client)?.[1] ?? EMPTY_STRING,
      ) ?? EMPTY_STRING
    );
  }

  getClientIds(): Ids {
    return arrayMap(
      this.#getClients(),
      (client) => this.ctx.getTags(client)[0],
    );
  }

  getClientAccess(clientId: Id): ClientAccess | undefined {
    return this.#getClientAccess(clientId);
  }

  closeClient(clientId: Id, code?: number, reason?: string): void {
    arrayForEach(this.#getOpenClients(clientId), (client) =>
      client.close(code, reason),
    );
  }

  getFragmentSize(): number | undefined {
    return undefined;
  }

  getRequestTimeoutSeconds(): number {
    return 1;
  }

  onIgnoredError(_error: any) {}

  onPathId(_pathId: Id, _addedOrRemoved: IdAddedOrRemoved) {}

  onClientId(_pathId: Id, _clientId: Id, _addedOrRemoved: IdAddedOrRemoved) {}

  onMessage(_fromClientId: Id, _toClientId: Id, _remainder: string) {}

  authorize(
    _pathId: Id,
    _request: Request,
  ): ClientAccess | undefined | Promise<ClientAccess | undefined> {
    return WRITABLE;
  }

  canWriteCell(
    _pathId: Id,
    _tableId: Id,
    _rowId: Id,
    _cellId: Id,
    _cell: CellOrUndefined,
    _context: ClientAccess['context'],
  ): boolean {
    return true;
  }

  canWriteValue(
    _pathId: Id,
    _valueId: Id,
    _value: ValueOrUndefined,
    _context: ClientAccess['context'],
  ): boolean {
    return true;
  }
}

export const getWsServerDurableObjectFetch =
  <Namespace extends string>(namespace: Namespace) =>
  (
    request: Request,
    env: {
      [namespace in Namespace]: DurableObjectNamespace<WsServerDurableObject>;
    },
  ) =>
    getClientId(request)
      ? env[namespace]
          .get(env[namespace].idFromName(getPathId(request)))
          .fetch(request)
      : createUpgradeRequiredResponse();
