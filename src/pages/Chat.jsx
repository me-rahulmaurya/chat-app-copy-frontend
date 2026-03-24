import { useState, useContext, useEffect, useRef } from 'react';
import useGetUsers from '../hooks/useGetUsers';
import useGetMessages from '../hooks/useGetMessages';
import useSendMessage from '../hooks/useSendMessage';
import { SocketContext } from '../context/SocketContext';
import { AuthContext } from '../context/AuthContext';

const Chat = () => {
  const { users } = useGetUsers();
  const { onlineUsers } = useContext(SocketContext);
  const { logout, authUser } = useContext(AuthContext);

  const [selectedUser, setSelectedUser] = useState(null);

  const { messages, setMessages } = useGetMessages(selectedUser);
  const { sendMessage } = useSendMessage(selectedUser, setMessages);

  const [text, setText] = useState('');
  const bottomRef = useRef();

  // listen for real-time incoming messages
  const { socket } = useContext(SocketContext);

  useEffect(() => {
    if (!socket) return;

    socket.on('newMessage', (msg) => {
      if (msg.senderId === selectedUser?._id) {
        setMessages((prev) => [...prev, msg]);
      }
    });

    return () => socket.off('newMessage');
  }, [socket, selectedUser]);

  // auto scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = (e) => {
    e.preventDefault();
    sendMessage(text);
    setText('');
  };

  return (
    <div className="chat-container">
      {/* Sidebar */}
      <div className="sidebar">
        <h2>Chats</h2>
        <button onClick={logout}>Logout</button>

        {users.map((user) => (
          <div
            key={user._id}
            className={`user ${selectedUser?._id === user._id ? 'active' : ''}`}
            onClick={() => setSelectedUser(user)}
          >
            <span>{user.username}</span>
            {onlineUsers.includes(user._id) && (
              <span className="online-dot" />
            )}
          </div>
        ))}
      </div>

      {/* Chat Area */}
      <div className="chat-box">
        {selectedUser ? (
          <>
            <div className="chat-header">
              <h3>{selectedUser.username}</h3>
            </div>

            <div className="messages">
              {messages.map((msg) => (
                <div
                  key={msg._id}
                  className={`message ${
                    msg.senderId === authUser._id ? 'sent' : 'received'
                  }`}
                >
                  {msg.message}
                </div>
              ))}
              <div ref={bottomRef} />
            </div>

            <form onSubmit={handleSend} className="input-box">
              <input
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Type a message..."
              />
              <button type="submit">Send</button>
            </form>
          </>
        ) : (
          <div className="no-chat">Select a user to start chatting 💬</div>
        )}
      </div>
    </div>
  );
};

export default Chat;