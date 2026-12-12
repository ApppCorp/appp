import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
	defaultLocale: "zh",

	/**
	 * 默认语言是中文，`/` 固定跳到 `/zh`。
	 *
	 * 站点是静态导出，没有 proxy / middleware（见 src/app/root-redirect.tsx），
	 * 所以不做浏览器语言探测，也不写 locale cookie。
	 */
	localeDetection: false,
	locales: ["zh", "en"]
});