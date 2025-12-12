import cookie from 'cookie';

export function socketCookieParser() {
    return function (socket, next) {
        if (socket.request.headers.cookie) {
            socket.request.cookies = cookie.parse(socket.request.headers.cookie);
        }

        next();
    };
}