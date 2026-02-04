import React from "react";

const FEEDBACK_URL = "https://forms.gle/KhUDLih4nGogJedW9";

export default function Feedback() {
	return (
		<a
			href={FEEDBACK_URL}
			target="_blank"
			rel="noreferrer"
			className="group block rounded-3xl border border-emerald-200 bg-emerald-50 p-6 shadow-sm transition hover:border-emerald-300 hover:bg-emerald-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:hover:bg-emerald-950/45"
		>
			<div className="flex items-start justify-between gap-4">
				<div className="space-y-1">
					<p className="text-sm font-semibold text-emerald-900 dark:text-emerald-200">Feedback</p>
					<p className="text-base font-medium text-emerald-800 dark:text-emerald-100">
						Help us improve AroundU
					</p>
					<p className="text-sm text-emerald-700/90 dark:text-emerald-200/80">
						Open the feedback form in a new tab.
					</p>
				</div>

				<span className="shrink-0 rounded-full bg-emerald-600 px-3 py-1.5 text-sm font-semibold text-white transition group-hover:bg-emerald-700">
					Open
				</span>
			</div>
		</a>
	);
}
