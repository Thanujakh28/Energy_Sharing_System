let io;

const initSocket = (serverIo) => {
    io = serverIo;
};

const getIO = () => {
    return io;
};

module.exports = {
    initSocket,
    getIO,
};