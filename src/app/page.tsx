import type { JSX } from "react";
import React from "react";

import RootRedirect from "./root-redirect";

/**
 * 根路径 "/" → 默认语言（中文）。
 *
 * 具体跳转逻辑见 ./root-redirect.tsx：静态导出不支持 redirect()，
 * 只能用静态跳转页。
 */
export default function RootPage(): JSX.Element {
	return <RootRedirect />;
}
