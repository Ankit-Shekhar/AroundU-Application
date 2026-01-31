import React, { Suspense, useMemo } from "react";

const Spline = React.lazy(() => import("@splinetool/react-spline"));

export default function SplineEmbed({
	scene,
	className = "",
	placeholder = null,
}) {
	const resolvedScene = useMemo(() => {
		const s = String(scene || "").trim();
		return s.length > 0 ? s : null;
	}, [scene]);

	if (!resolvedScene) return placeholder;

	return (
		<div className={className}>
			<Suspense fallback={placeholder}>
				<Spline scene={resolvedScene} />
			</Suspense>
		</div>
	);
}
