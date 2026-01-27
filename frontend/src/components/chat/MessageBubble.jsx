
import React, { useMemo } from "react";

export default function MessageBubble({ message, currentUserId }) {
	const sender = useMemo(() => {
		const senderObj = message?.senderId && typeof message.senderId === "object" ? message.senderId : null;
		const senderId = senderObj?._id || senderObj?.id || message?.senderId || message?.sender || null;
		const name = message?.senderName || senderObj?.name || "";
		const avatar = message?.senderAvatar || senderObj?.avatar || "";
		const initial = String(name || "M").trim().charAt(0).toUpperCase() || "M";
		return { senderId, name, avatar, initial };
	}, [message]);

	const isMe = useMemo(() => {
		if (!currentUserId) return false;
		if (!sender.senderId) return false;
		return String(sender.senderId) === String(currentUserId);
	}, [currentUserId, sender.senderId]);

	const mediaType = String(message?.mediaType || "").toLowerCase();
	const hasMedia = typeof message?.mediaUrl === "string" && message.mediaUrl.length > 0;
	const hasText = typeof message?.text === "string" && message.text.trim().length > 0;

	return (
		<div className={isMe ? "flex justify-end" : "flex justify-start"}>
			<div className={isMe ? "flex gap-2 max-w-[85%]" : "flex gap-2 max-w-[85%]"}>
				{!isMe ? (
					sender.avatar ? (
						<img
							src={sender.avatar}
							alt=""
							title={sender.name || "Member"}
							className="h-7 w-7 rounded-full object-cover border border-slate-200 flex-shrink-0"
						/>
					) : (
						<div
							title={sender.name || "Member"}
							className="h-7 w-7 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-xs text-slate-700 flex-shrink-0"
						>
							{sender.initial}
						</div>
					)
				) : null}

				<div
					className={
						isMe
							? "bg-indigo-600 text-white rounded-2xl rounded-br-md px-3 py-2 shadow-sm"
							: "bg-slate-100 text-slate-900 rounded-2xl rounded-bl-md px-3 py-2 shadow-sm border border-slate-200"
					}
				>
					{hasText ? <div className="whitespace-pre-wrap text-sm leading-relaxed">{message.text}</div> : null}

					{hasMedia ? (
						<div className={hasText ? "mt-2" : ""}>
							{mediaType === "image" ? (
								<img
									src={message.mediaUrl}
									alt="attachment"
									className="w-full max-w-[320px] rounded-xl border border-slate-200"
								/>
							) : mediaType === "video" ? (
								<video
									src={message.mediaUrl}
									controls
									className="w-full max-w-[320px] rounded-xl border border-slate-200"
								/>
							) : (
								<a
									href={message.mediaUrl}
									target="_blank"
									rel="noreferrer"
									className={isMe ? "underline text-white" : "underline text-slate-700"}
								>
									Open attachment
								</a>
							)}
						</div>
					) : null}
				</div>
			</div>
		</div>
	);
}
