import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
	defaultLocale: "zh",

	/**
	 * 默认语言是中文，`/` 固定跳到 `/zh`。
	 *
	 * 站点是静态导出，没有 proxy / middleware（见 src/app/(root)/root-redirect.tsx），
	 * 所以不做浏览器语言探测，也不写 locale cookie。
	 */
	localeDetection: false,
	locales: ["zh", "en"]
});

/**
 * BCP 47 语言标签：zh 需要指明简体，en 指明澳大利亚。
 *
 * 放在这里是为了让"默认语言"只有一个出处：
 * 改 routing.defaultLocale，根路径跳转和 <html lang> 会一起跟着变。
 */
export const HTML_LANG: Record<string, string> = {
	en: "en-AU",
	zh: "zh-Hans"
};
