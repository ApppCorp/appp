"use client";
import type { JSX } from "react";
import React, { useEffect } from "react";

/**
 * 根路径跳转页。
 *
 * 静态导出不支持 redirect()，所以 "/" 由这个静态页面负责跳转：
 * 脚本立即跳到默认语言（中文），<meta refresh> 作为禁用 JS 时的兜底。
 * 链接全部用相对路径（./zh/），因此不受 basePath 影响。
 */
export default function RootRedirect(): JSX.Element {
	useEffect(() => {
		window.location.replace("./zh/");
	}, []);

	return (
		<>
			<meta content="0; url=./zh/" httpEquiv="refresh" />
			<main
				style={{
					alignItems: "center",
					background: "#0b1f2e",
					color: "#f4f1ea",
					display: "flex",
					flexDirection: "column",
					fontFamily: "system-ui, -apple-system, \"Segoe UI\", sans-serif",
					gap: "1.25rem",
					justifyContent: "center",
					minHeight: "100vh",
					padding: "2rem",
					textAlign: "center"
				}}
			>
				<p style={{ color: "#c6a15b", fontSize: "0.75rem", letterSpacing: "0.2em", margin: 0 }}>
					APPP
				</p>
				<h1 style={{ fontSize: "1.5rem", fontWeight: 500, margin: 0 }}>
					Australia Premium Products Platform
				</h1>
				<p style={{ color: "rgba(244,241,234,0.6)", fontSize: "0.875rem", margin: 0 }}>
					正在前往中文版… / Taking you to the Chinese site…
				</p>
				<p style={{ fontSize: "0.875rem", margin: 0 }}>
					<a href="./zh/" style={{ color: "#f4f1ea", marginRight: "1rem" }}>
						中文
					</a>
					<a href="./en/" style={{ color: "#c6a15b" }}>
						English
					</a>
				</p>
			</main>
		</>
	);
}
