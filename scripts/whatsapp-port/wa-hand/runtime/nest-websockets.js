// @nestjs/websockets stand-in. runtime/gateway.js wires socket.io from Class.__nest.
const decorator = () => () => undefined;
export const WebSocketGateway = decorator;
export const WebSocketServer = decorator;
export const SubscribeMessage = decorator;
export const ConnectedSocket = decorator;
export const MessageBody = decorator;
export class WsException extends Error {
	constructor(error) {
		super(typeof error === 'string' ? error : error?.message || 'WebSocket error');
		this.error = error;
	}
	getError() {
		return this.error;
	}
}
