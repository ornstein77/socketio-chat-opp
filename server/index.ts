
import express, {Application} from "express";
import http,{ Server } from "http";
import { Server  as IOServer} from "socket.io";
import cors from "cors";


class SocketServer{
    private app: Application
    private httpServer: Server
    private io: IOServer
    private readonly port: number = 3000

    constructor(port?: number){
        this.port = port || Number(process.env.PORT)
        this.app = express()
        this.httpServer = http.createServer(this.app)
        this.io = new IOServer(this.httpServer,{
            cors:{
                origin: "*",
                methods: ["GET","POST"]
            }
        })
        this.app.use(cors())
        this.configureRouter()
        this.configureSocketEvents()
    }

    private configureRouter(){
        this.app.get("/", (req,res) => res.send("hello"))
    }

    private configureSocketEvents(){
        this.io.on("connection", (socket)=>{
            console.log("connection:",socket.id)
            socket.broadcast.emit('server-message', 'Пользователь подключился')
            console.log(`Пользователь подключился ${socket.id}`)



            // socket.emit('message', "Hello");

            // socket.on("message1", (message) =>{
            //     console.log(message)
            // })
            


            socket.emit('server-message', `welcome to socketio   ваш id:${socket.id} `)
            
            socket.on("client-message", (message) =>{
                console.log(`Client message: ${socket.id}: ${message}`)
                socket.emit("server-message", `client: ${message}`)
                console.log(` back ${socket.id}: ${message}`)
                
                socket.broadcast.emit("server-message", `Пользователь ${socket.id}: ${message}`)
                console.log(` all ${socket.id}: ${message}`)
            })
           



            socket.on("disconnect",() => {    
                console.log("dissconected: ",socket.id)
                socket.broadcast.emit('server-message', 'Пользователь отключился');
                console.log(`Пользователь отключился ${socket.id}`)
            })
        })
    }
    public start(){
        this.httpServer.listen(
        this.port,
        () => console.log(`Listening at :${this.port}`))
    }
}

new SocketServer(3000).start()