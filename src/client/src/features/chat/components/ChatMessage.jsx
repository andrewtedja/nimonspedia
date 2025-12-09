import { useEffect } from "react";

export default function Message({ msg, me, onRead }) {
  const isMe = msg.sender === me || msg.sender_id === me;

  useEffect(() => {
    if (!isMe) onRead && onRead(msg.id);
  }, [isMe, msg.id, onRead]);

  const renderContent = () => {
    const type = msg.message_type || msg.type || (msg.file_url ? "image" : "text");
    if (type === "image") {
      return <img src={msg.file_url || msg.content || msg.text} alt="attachment" style={{ maxWidth: 240 }} />;
    }
    if (type === "item_preview") {
      return (
        <div className="item-preview">
          <div>{msg.content}</div>
          <div>Product: {msg.product_id || msg.productId || "-"}</div>
        </div>
      );
    }
    return <div>{msg.content || msg.text}</div>;
  };

  const readCount = (msg.readBy && msg.readBy.length) || 0;

  return (
    <div className={'message ${isMe ? "me" : "other"}'}>
      <div className="bubble">
        {renderContent()}
        {isMe && <span className="read">{readCount > 0 ? "read" : "sent"}</span>}
      </div>
    </div>
  );
}
