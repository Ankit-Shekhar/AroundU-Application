import React, { useRef } from "react";

function AttachmentIcon({ className = "" }) {
	return (
		<svg
			className={className}
			width="18"
			height="18"
			viewBox="0 0 24 24"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			aria-hidden="true"
		>
			<path
				d="M21.44 11.05l-8.49 8.49a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.19 9.19a2 2 0 01-2.83-2.83l8.49-8.49"
				stroke="currentColor"
				strokeWidth="2"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	);
}

export default function FilePickerButton({
	accept,
	disabled,
	required,
	multiple,
	onChange,
	onKeyDown,
	buttonText = "Choose file",
	className = "",
}) {
	const inputRef = useRef(null);

	return (
		<div className={className}>
			<input
				ref={inputRef}
				type="file"
				accept={accept}
				disabled={disabled}
				required={required}
				multiple={multiple}
				onChange={onChange}
				className="hidden"
			/>
			<button
				type="button"
				onClick={() => {
					if (inputRef.current) inputRef.current.value = "";
					inputRef.current?.click();
				}}
				onKeyDown={onKeyDown}
				disabled={disabled}
				className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
			>
				<AttachmentIcon className="text-slate-700" />
				<span>{buttonText}</span>
			</button>
		</div>
	);
}
