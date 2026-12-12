/**
 * 把静态产物发布到 gh-pages 分支。
 *
 * 用法：
 *   npm run build && npm run publish          # 本地发布
 *   PUBLISH_REMOTE=<带 token 的仓库地址> npm run publish   # CI 发布
 *
 * 产物在 dist/（next build --output=export 生成），
 * 这里额外补上 readme.md 和 .nojekyll 后提交到 gh-pages。
 * .nojekyll 必须有，否则 GitHub Pages 的 Jekyll 会把 _next/ 目录整个忽略掉。
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "dist");
const BRANCH = "gh-pages";

function git(args: string[], cwd: string): string {
	return execFileSync("git", args, {
		cwd,
		encoding: "utf8",
		stdio: ["ignore", "pipe", "inherit"]
	});
}

function fail(message: string): never {
	console.error(`\n[publish] ${message}\n`);
	process.exit(1);
}

if (!fs.existsSync(path.join(OUT, "index.html"))) {
	fail("dist/index.html 不存在，请先运行 npm run build");
}

/** 远端地址：CI 里通过 PUBLISH_REMOTE 传入带 token 的地址，本地取 origin。 */
const remote = process.env.PUBLISH_REMOTE || git(["remote", "get-url", "origin"], ROOT).trim();
if (!remote) {
	fail("拿不到远端地址，请设置 PUBLISH_REMOTE");
}

/** 补齐 Pages 需要的两个额外文件。 */
fs.copyFileSync(path.join(ROOT, "readme.md"), path.join(OUT, "readme.md"));
fs.writeFileSync(path.join(OUT, ".nojekyll"), "");

const source = git(["rev-parse", "--short", "HEAD"], ROOT).trim();
const workspace = fs.mkdtempSync(path.join(os.tmpdir(), "appp-gh-pages-"));

try {
	git(["init", "-q", "-b", BRANCH], workspace);
	git(["remote", "add", "origin", remote], workspace);

	// 沿用 gh-pages 原有历史，这样发布只是追加一次提交，而不是强推覆盖。
	try {
		git(["fetch", "-q", remote, BRANCH], workspace);
		git(["reset", "-q", "--hard", "FETCH_HEAD"], workspace);
		console.log("[publish] 沿用 gh-pages 现有历史");
	} catch {
		console.log("[publish] gh-pages 还没有历史，从空提交开始");
	}

	// 清掉旧站点的文件，只留 .git。
	for (const entry of fs.readdirSync(workspace)) {
		if (entry === ".git") {
			continue;
		}
		fs.rmSync(path.join(workspace, entry), { force: true, recursive: true });
	}

	/**
	 * 拷入新产物。
	 *
	 * 跳过两类东西：
	 * - .DS_Store：macOS 的目录残留；
	 * - dev/：`next dev` 的类型、缓存和 trace 文件。
	 *   因为 distDir 就是 dist，dev 服务器会把中间产物写进同一个目录，
	 *   它们不属于站点内容。
	 */
	fs.cpSync(OUT, workspace, {
		filter: source => {
			const name = path.basename(source);
			return name !== ".DS_Store" && name !== "dev";
		},
		recursive: true
	});

	git(["add", "-A"], workspace);
	git([
		"-c", "user.name=appp-bot",
		"-c", "user.email=appp-bot@users.noreply.github.com",
		"commit", "-q", "-m", `deploy: publish static site (${source})`
	], workspace);
	git(["push", "origin", BRANCH], workspace);

	const files = git(["ls-tree", "-r", "--name-only", "HEAD"], workspace).trim().split("\n").length;
	console.log(`[publish] 已发布 ${files} 个文件到 ${BRANCH}（来源 ${source}）`);
} catch (error) {
	fail(`发布失败：${(error as Error).message}`);
} finally {
	fs.rmSync(workspace, { force: true, recursive: true });
}
