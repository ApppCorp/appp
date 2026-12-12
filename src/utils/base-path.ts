/**
 * 站点挂载在子路径下时的路径前缀。
 *
 * next.config.ts 把 basePath 同时写进了 Next 的 basePath 和
 * NEXT_PUBLIC_BASE_PATH（构建时内联进产物），所以这里直接读环境变量，
 * 客户端组件与服务端组件拿到的都是同一个值。
 */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** 站点根域名，用于拼 canonical / OG 等绝对地址。 */
export const SITE_ORIGIN = process.env.NEXT_PUBLIC_SITE_ORIGIN ?? "https://apppcorp.github.io";

/**
 * 给以 / 开头的绝对路径补上站点前缀。
 *
 * Next 自己生成的链接（next/link、next/image）已经带上了 basePath，
 * 这里只处理页面里手写的路径，例如 public 目录下的图片。
 */
export function withBasePath(path: string): string {
	if (!path || !path.startsWith("/")) {
		return path;
	}
	return `${BASE_PATH}${path}`;
}

/**
 * 给 srcset 里的每一个候选 URL 补前缀。
 *
 * srcset 的格式是 "url 600w, url 900w"，URL 与描述之间是空格，
 * 所以要逐条处理再拼回去。
 */
export function withBasePathInSrcSet(srcSet: string): string {
	return srcSet
		.split(",")
		.map(entry => {
			const [url, ...descriptors] = entry.trim().split(/\s+/);
			return [withBasePath(url), ...descriptors].join(" ");
		})
		.join(", ");
}
