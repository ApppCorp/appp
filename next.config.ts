import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

/**
 * GitHub Pages 项目站点地址：https://apppcorp.github.io/appp/
 *
 * 站点挂在仓库子路径 /appp 下，所以 Next 自身的资源（_next/static 等）
 * 需要带这个前缀，页面里手写的静态资源路径也要自己拼（见 src/utils/base-path.ts）。
 */
const BASE_PATH = "/appp";

/** 站点根域名，仅用于拼 canonical / OG 等绝对地址。 */
const SITE_ORIGIN = "https://apppcorp.github.io";

const nextConfig: NextConfig = {
	/** 挂载在 /appp 子路径下。 */
	basePath: BASE_PATH,

	/**
	 * 把 BASE_PATH 注入运行时，页面里手写的 /img/... 路径靠它补前缀。
	 * Next 会在构建时把 NEXT_PUBLIC_* 内联进产物，不依赖任何服务端环境变量。
	 */
	env: {
		NEXT_PUBLIC_BASE_PATH: BASE_PATH,
		NEXT_PUBLIC_SITE_ORIGIN: SITE_ORIGIN
	},

	/** 导出纯静态站点到 dist/，交给 GitHub Pages 托管。 */
	output: "export",

	/**
	 * 导出目录：dist/（默认是 out/）。
	 * 构建缓存和中间产物仍然留在 .next/，不会被一起导出去。
	 */
	distDir: "dist",

	/**
	 * 生成 zh/index.html、en/index.html 这样的目录式页面。
	 * GitHub Pages 不做 URL 重写，没有尾斜杠的话 /zh 会 404。
	 */
	trailingSlash: true,

	/** 静态导出没有图片优化服务器，直接输出原图。 */
	images: {
		unoptimized: true
	}
};

const withNextIntl = createNextIntlPlugin();

export default withNextIntl(nextConfig);
