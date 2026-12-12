import type { JSX, ReactNode } from "react";
import React from "react";
import { Plus_Jakarta_Sans, Source_Serif_4 } from "next/font/google";

import "../globals.css";
import { cn } from "@/utils/cn";

const sans = Plus_Jakarta_Sans({
	display: "swap",
	subsets: ["latin"],
	variable: "--appp-sans"
});

const serif = Source_Serif_4({
	display: "swap",
	subsets: ["latin"],
	variable: "--appp-serif"
});

/**
 * 根路径（"/"）的根布局。
 *
 * 站点有两个根布局：本文件和 [locale]/layout.tsx。
 * Next 要求每个根布局都自己提供 <html> / <body>，
 * 根布局不能放在 app/layout.tsx —— 否则它就成了所有路由的根布局，
 * 而 [locale] 那边的语言布局也就没法再输出 <html> 了。
 *
 * 这里只服务 "/" 的静态跳转页，语言固定为默认的中文。
 */
export default function RootLayout({ children }: { children: ReactNode }): JSX.Element {
	return (
		<html
			className={cn(sans.variable, serif.variable)}
			data-theme="appp"
			lang="zh-Hans"
			suppressHydrationWarning
		>
			<body className={cn("bg-base-100 font-sans text-base-content antialiased")}>
				{children}
			</body>
		</html>
	);
}
