import type { Metadata } from "next";
import type { JSX, ReactNode } from "react";
import React from "react";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { Plus_Jakarta_Sans, Source_Serif_4 } from "next/font/google";
import { notFound } from "next/navigation";

import "../globals.css";
import { Gotop } from "@/components";
import { HTML_LANG, routing } from "@/i18n/routing";
import { Footer, Navbar } from "@/layouts";
import { BASE_PATH, SITE_ORIGIN } from "@/utils/base-path";
import { cn } from "@/utils/cn";
import { OG_IMAGE } from "@/utils/images";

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
 * 静态导出必须提前知道要生成哪些语言版本。
 * 没有这个函数，`next build` 在 output: "export" 下会直接报错。
 */
export function generateStaticParams(): Array<{ locale: string }> {
	return routing.locales.map(locale => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
	const { locale } = await params;
	const t = await getTranslations({ locale, namespace: "meta" });

	return {
		alternates: {
			canonical: `${SITE_ORIGIN}${BASE_PATH}/${locale}`,
			languages: {
				en: `${SITE_ORIGIN}${BASE_PATH}/en`,
				zh: `${SITE_ORIGIN}${BASE_PATH}/zh`
			}
		},
		authors: [{ name: "Australia Premium Products Platform Pty Ltd" }],
		description: t("description"),
		keywords: t.raw("keywords") as string[],
		metadataBase: new URL(`${SITE_ORIGIN}${BASE_PATH}`),
		openGraph: {
			description: t("description"),
			images: [{ height: 630, url: `${SITE_ORIGIN}${BASE_PATH}${OG_IMAGE}`, width: 1200 }],
			locale: locale === "zh" ? "zh_CN" : "en_AU",
			siteName: "Australia Premium Products Platform",
			title: t("title"),
			type: "website"
		},
		title: t("title")
	};
}

export default async function LocaleLayout({
	children,
	params
}: Readonly<{
	children: ReactNode
	params: Promise<{ locale: string }>
}>): Promise<JSX.Element> {
	const { locale } = await params;

	/**
	 * 只认路由表里的语言（zh / en）。
	 *
	 * 静态导出只会生成这两份，其他路径在线上本来就不存在。
	 * 注意：dev 环境下 "output: export" 的框架校验会先一步拒绝未知语言（500），
	 * 这个判断在这里是兜底，不依赖当前运行模式。
	 */
	if (!routing.locales.includes(locale as typeof routing.locales[number])) {
		notFound();
	}

	/**
	 * 告诉 next-intl 当前请求的语言。
	 * 不加这一句，服务端组件里的 useTranslations 会去读请求头，
	 * 页面就没法被静态导出（构建时报 "used headers()"）。
	 */
	setRequestLocale(locale);

	const messages = await getMessages();
	return (
		<html
			className={cn(sans.variable, serif.variable)}
			data-theme="appp"
			lang={HTML_LANG[locale] ?? locale}
			suppressHydrationWarning
		>
			<body className={cn("bg-base-100 font-sans text-base-content antialiased")}>
				<NextIntlClientProvider locale={locale} messages={messages}>
					<Navbar />
					{children}
					<Footer />
					<Gotop />
				</NextIntlClientProvider>
			</body>
		</html>
	);
}
