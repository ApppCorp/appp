import type { JSX } from "react";
import React from "react";
import { setRequestLocale } from "next-intl/server";

import About from "./home/about";
import ChinaMarket from "./home/china-market";
import Contact from "./home/contact";
import Hero from "./home/hero";
import PrivateLabel from "./home/private-label";
import Products from "./home/products";
import Services from "./home/services";
import WhyUs from "./home/why-us";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }): Promise<JSX.Element> {
	const { locale } = await params;

	/** 与布局保持一致：不锁定语言的话，服务端组件会退化成动态渲染，无法静态导出。 */
	setRequestLocale(locale);

	return (
		<main>
			<Hero />
			<About />
			<Services />
			<Products />
			<ChinaMarket />
			<PrivateLabel />
			<WhyUs />
			<Contact />
		</main>
	);
}
