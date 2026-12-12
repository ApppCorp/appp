"use client";
import type { JSX } from "react";
import React, { useEffect } from "react";

import { routing } from "@/i18n/routing";

/**
 * 根路径跳转页。
 *
 * 静态导出不支持 redirect()，所以 "/" 由这个静态页面负责跳转：
 * 脚本立即跳到默认语言，<meta refresh> 作为禁用 JS 时的兜底。
 * 链接全部用相对路径（./zh/），因此不受 basePath 影响。
 *
 * 目标语言取自 routing.defaultLocale，想改成默认英文只需改那一处。
 */
const DEFAULT_LOCALE = routing.defaultLocale;

/** 兜底页上的语言名称与提示语；新增语言时在这里补一条即可。 */
const LOCALE_LABEL: Record<string, string> = {
	en: "English",
	zh: "中文"
};

const LOCALE_HINT: Record<string, string> = {
	en: "Taking you to the English site…",
	zh: "正在前往中文版…"
};

export default function RootRedirect(): JSX.Element {
	useEffect(() => {
		window.location.replace(`./${DEFAULT_LOCALE}/`);
	}, []);

	return (
		<>
			<meta content={`0; url=./${DEFAULT_LOCALE}/`} httpEquiv="refresh" />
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
					{LOCALE_HINT[DEFAULT_LOCALE] ?? LOCALE_HINT.en}
				</p>
				<p style={{ fontSize: "0.875rem", margin: 0 }}>
					{routing.locales.map(locale => (
						<a
							key={locale}
							href={`./${locale}/`}
							style={{
								color: locale === DEFAULT_LOCALE ? "#c6a15b" : "#f4f1ea",
								marginRight: "1rem"
							}}
						>
							{LOCALE_LABEL[locale] ?? locale}
						</a>
					))}
				</p>
			</main>
		</>
	);
}
