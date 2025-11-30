import { createContext, useContext, useEffect, useState } from 'react'
import { io } from 'socket.io-client'

const SocketContext = createContext()

export const useSocket = () => {
    const context = useContext(SocketContext)
    if (!context) {
        throw new Error('useSocket must be used within a SocketProvider')
    }
    return context
}

export const SocketProvider = ({ children }) => {
    const [socket, setSocket] = useState(null)
    const [connected, setConnected] = useState(false)

    useEffect(() => {
        // Connect to the server
        // Use environment variable for production, fallback to localhost for development
        const serverUrl = import.meta.env.VITE_SERVER_URL || 'http://localhost:3001'

        const newSocket = io(serverUrl, {
            transports: ['websocket', 'polling'],
            reconnection: true,
            reconnectionDelay: 1000,
            reconnectionAttempts: 5
        })

        newSocket.on('connect', () => {
            console.log('Connected to server:', newSocket.id)
            setConnected(true)
        })

        newSocket.on('disconnect', () => {
            console.log('Disconnected from server')
            setConnected(false)
        })

        newSocket.on('error', (error) => {
            console.error('Socket error:', error)
        })

        setSocket(newSocket)

        return () => {
            newSocket.close()
        }
    }, [])

    const value = {
        socket,
        connected
    }

    return (
        <SocketContext.Provider value={value}>
            {children}
        </SocketContext.Provider>
    )
}
