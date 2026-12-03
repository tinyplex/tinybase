/// synchronizer-ws-server
import type {IncomingMessage} from 'http';
import type {WebSocketServer} from 'ws';
import type {Id, IdOrNull, Ids} from '../../../common/with-schemas/index.d.ts';
import type {MergeableStore} from '../../../mergeable-store/with-schemas/index.d.ts';
import type {
  Persister,
  Persists,
} from '../../../persisters/with-schemas/index.d.ts';
import type {
  CellOrUndefined,
  ValueOrUndefined,
} from '../../../store/index.d.ts';
import type {
  IdAddedOrRemoved,
  OptionalSchemas,
} from '../../../store/with-schemas/index.d.ts';

/// PathIdsListener
export type PathIdsListener<Schemas extends OptionalSchemas = OptionalSchemas> =
  (
    wsServer: WsServer<Schemas>,
    pathId: Id,
    addedOrRemoved: IdAddedOrRemoved,
  ) => void;

/// ClientIdsListener
export type ClientIdsListener<
  Schemas extends OptionalSchemas = OptionalSchemas,
> = (
  wsServer: WsServer<Schemas>,
  pathId: Id,
  clientId: Id,
  addedOrRemoved: IdAddedOrRemoved,
) => void;

/// ClientAccess
export type ClientAccess = {
  /// ClientAccess.readOnly
  readonly readOnly?: boolean;
  /// ClientAccess.context
  readonly context?: {[key: string]: any};
};

/// Authorize
export type Authorize = (
  pathId: Id,
  request: IncomingMessage,
) => ClientAccess | undefined | Promise<ClientAccess | undefined>;

/// CanWriteCell
export type CanWriteCell = (
  pathId: Id,
  tableId: Id,
  rowId: Id,
  cellId: Id,
  cell: CellOrUndefined,
  context: {[key: string]: any} | undefined,
) => boolean;

/// CanWriteValue
export type CanWriteValue = (
  pathId: Id,
  valueId: Id,
  value: ValueOrUndefined,
  context: {[key: string]: any} | undefined,
) => boolean;

/// WsServerStats
export type WsServerStats = {
  /// WsServerStats.paths
  paths: number;
  /// WsServerStats.clients
  clients: number;
};

/// WsServer
export interface WsServer<Schemas extends OptionalSchemas = OptionalSchemas> {
  /// WsServer.getWebSocketServer
  getWebSocketServer(): WebSocketServer;
  /// WsServer.getPathIds
  getPathIds(): Ids;
  /// WsServer.getPersister
  getPersister(
    pathId: Id,
  ):
    | Persister<
        Schemas,
        Persists.MergeableStoreOnly | Persists.StoreOrMergeableStore
      >
    | undefined;
  /// WsServer.getClientIds
  getClientIds(pathId: Id): Ids;
  /// WsServer.getClientAccess
  getClientAccess(pathId: Id, clientId: Id): ClientAccess | undefined;
  /// WsServer.closeClient
  closeClient(
    pathId: Id,
    clientId: Id,
    code?: number,
    reason?: string,
  ): WsServer<Schemas>;
  /// WsServer.addPathIdsListener
  addPathIdsListener(listener: PathIdsListener<Schemas>): Id;
  /// WsServer.addClientIdsListener
  addClientIdsListener(
    pathId: IdOrNull,
    listener: ClientIdsListener<Schemas>,
  ): Id;
  /// WsServer.delListener
  delListener(listenerId: Id): WsServer<Schemas>;
  /// WsServer.getStats
  getStats(): WsServerStats;
  /// WsServer.destroy
  destroy(): Promise<void>;
}

/// WsServerOptions
export type WsServerOptions<
  Schemas extends OptionalSchemas,
  PathPersister extends Persister<
    Schemas,
    Persists.MergeableStoreOnly | Persists.StoreOrMergeableStore
  >,
> = {
  /// WsServerOptions.createPersisterForPath
  readonly createPersisterForPath?: (
    pathId: Id,
  ) =>
    | PathPersister
    | [PathPersister, (store: MergeableStore<Schemas>) => void]
    | Promise<PathPersister>
    | Promise<[PathPersister, (store: MergeableStore<Schemas>) => void]>
    | undefined;
  /// WsServerOptions.authorize
  readonly authorize?: Authorize;
  /// WsServerOptions.canWriteCell
  readonly canWriteCell?: CanWriteCell;
  /// WsServerOptions.canWriteValue
  readonly canWriteValue?: CanWriteValue;
  /// WsServerOptions.onIgnoredError
  readonly onIgnoredError?: (error: any) => void;
  /// WsServerOptions.requestTimeoutSeconds
  readonly requestTimeoutSeconds?: number;
  /// WsServerOptions.fragmentSize
  readonly fragmentSize?: number;
  /// WsServerOptions.maxBufferSize
  readonly maxBufferSize?: number;
};

/// createWsServer
export function createWsServer<
  Schemas extends OptionalSchemas,
  PathPersister extends Persister<
    Schemas,
    Persists.MergeableStoreOnly | Persists.StoreOrMergeableStore
  >,
>(
  webSocketServer: WebSocketServer,
  createPersisterForPath?: (
    pathId: Id,
  ) =>
    | PathPersister
    | [PathPersister, (store: MergeableStore<Schemas>) => void]
    | Promise<PathPersister>
    | Promise<[PathPersister, (store: MergeableStore<Schemas>) => void]>
    | undefined,
  onIgnoredError?: (error: any) => void,
  requestTimeoutSeconds?: number,
  fragmentSize?: number,
): WsServer<Schemas>;

/// createWsServer.2
export function createWsServer<
  Schemas extends OptionalSchemas,
  PathPersister extends Persister<
    Schemas,
    Persists.MergeableStoreOnly | Persists.StoreOrMergeableStore
  >,
>(
  webSocketServer: WebSocketServer,
  options: WsServerOptions<Schemas, PathPersister>,
): WsServer<Schemas>;
