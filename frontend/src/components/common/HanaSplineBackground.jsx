import React, { useEffect, useMemo } from "react";

const DEFAULT_HANA_VIEWER_SRC =
	"https://cdn.spline.design/@splinetool/hana-viewer@1.2.38/hana-viewer.js";

const DEFAULT_SCENE_URL =
	"https://prod.spline.design/JOoSXS7XtAduAqul-hi6/scene.hanacode";

export default function HanaSplineBackground({
	sceneUrl,
	scriptSrc,
	className = "",
}) {
	const resolved = useMemo(() => {
		const src = String(scriptSrc || import.meta.env.VITE_SPLINE_HANA_VIEWER_SRC || DEFAULT_HANA_VIEWER_SRC).trim();
		const scene = String(sceneUrl || import.meta.env.VITE_SPLINE_HANA_SCENE_URL || DEFAULT_SCENE_URL).trim();
		return {
			src: src || null,
			scene: scene || null,
		};
	}, [sceneUrl, scriptSrc]);

	useEffect(() => {
		if (!resolved.src) return;
		const already = document.querySelector(`script[data-hana-viewer="true"][src="${resolved.src}"]`);
		if (already) return;

		const s = document.createElement("script");
		s.type = "module";
		s.src = resolved.src;
		s.async = true;
		s.dataset.hanaViewer = "true";
		document.head.appendChild(s);
	}, [resolved.src]);

	if (!resolved.scene) return null;

	return (
		<div className={className}>
			{/* hana-viewer is a Spline web component loaded via module script */}
			<hana-viewer
				url={resolved.scene}
				style={{ width: "100%", height: "100%" }}
				aria-hidden="true"
			/>
		</div>
	);
}
