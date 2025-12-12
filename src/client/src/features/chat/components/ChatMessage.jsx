import { useEffect, useMemo } from "react";

export default function Message({ msg, currentUserId, onRead }) {
  const isMe = msg.sender === currentUserId || msg.sender_id === currentUserId;

  const product = useMemo(() => {
    if ((msg.message_type === "item_preview" || msg.type === "item_preview") && msg.product_id) {
      return { product_id: msg.product_id, name: `Produk ${msg.product_id}` };
    }
    return null;
  }, [msg.product_id, msg.message_type, msg.type]);

  useEffect(() => {
    if (!isMe && onRead) {
      onRead(msg.message_id || msg.id);
    }
  }, [isMe, msg.message_id, msg.id, onRead]);

  const renderContent = () => {
    const type = msg.message_type || msg.type || (msg.file_url ? "image" : "text");

    if (type === "image") {
      return <img src={msg.file_url || msg.content || msg.file_path} alt="attachment" className="max-w-xs rounded-lg" />;
    }

    if (type === "item_preview" && product) {
      return (
        <div className="bg-white rounded-lg border border-gray-200 p-3 max-w-xs overflow-hidden">
          <div className="text-sm text-gray-600 mb-2">{msg.content || ""}</div>
          <div className="border-t pt-2">
            <div className="text-sm font-semibold text-gray-900">{product.name || `Produk #${product.product_id}`}</div>
            {product.image && <img src={product.image} alt={product.name} className="w-full mt-2 rounded" />}
            {product.price && <div className="text-green-600 font-bold mt-2">Rp {product.price?.toLocaleString?.("id-ID")}</div>}
          </div>
        </div>
      );
    }

    return <p className="text-gray-900 whitespace-wrap wrap-break-word">{msg.content || msg.text || ""}</p>;
  };
  const convertDate = (dateString) => {
		if (!dateString) return null;
		const dateStr =
			typeof dateString === "string" ? dateString : dateString.date;
		if (!dateStr) return null;

		const iso = dateStr.includes("T") ? dateStr : dateStr.replace(" ", "T") + "Z";
		return new Date(iso);
	};

  const readCount = (msg.readBy && msg.readBy.length) || 0;
  const timestamp = msg.created_at
    ? convertDate(msg.created_at).toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

  return (
    <div className={`flex ${isMe ? "justify-end" : "justify-start"} mb-4 animate-fadeIn`}>
      <div
        className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${
          isMe ? "bg-green-500 text-white rounded-br-none" : "bg-gray-100 text-gray-900 rounded-bl-none"
        }`}>
        {renderContent()}
        <div className={`text-xs mt-1 flex items-center gap-1 ${isMe ? "text-green-100" : "text-gray-500"}`}>
          <span>{timestamp}</span>
          {isMe && <span className="ml-1">{readCount > 0 ? "read" : "sent"}</span>}
        </div>
      </div>
    </div>
  );
}
