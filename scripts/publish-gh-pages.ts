/**
 * 把静态产物发布到 gh-pages 分支。
 *
 * 用法：
 *   npm run build && npm run publish          # 本地：自动用 origin 的 gh-pages 历史
 *   PUBLISH_DIR=<gh-pages 检出目录> npm run publish   # CI：推送到已检出的仓库
 *
 * 产物在 dist/（next build --output=export 生成），
 * 这里额外补上 readme.md 和 .nojekyll 后提交到 gh-pages。
 * .nojekyll 必须有，否则 GitHub Pages 的 Jekyll 会把 _next/ 目录整个忽略掉。
 *
 * 两种发布方式：
 * - 本地：在临时目录新开仓库，拉取 origin/gh-pages 的历史后追加一次提交（不强推）；
 * - CI：actions/checkout 会把 gh-pages 检出到某个目录，凭据已经写进那个仓库的配置，
 *   所以直接把产物拷进去再推送即可，工作流里不需要出现任何 token。
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "dist");
const BRANCH = "gh-pages";

interface GitOptions {
	cwd: string

	/** 允许失败（例如仓库还没有 gh-pages 历史） */
	allowFailure?: boolean
}

function git(args: string[], { allowFailure = false, cwd }: GitOptions): string {
	try {
		return execFileSync("git", args, {
			cwd,
			encoding: "utf8",
			stdio: ["ignore", "pipe", "inherit"]
		});
	} catch (error) {
		if (allowFailure) {
			return "";
		}
		throw error;
	}
}

function fail(message: string): never {
	console.error(`\n[publish] ${message}\n`);
	process.exit(1);
}

if (!fs.existsSync(path.join(OUT, "index.html"))) {
	fail("dist/index.html 不存在，请先运行 npm run build");
}

/** 两个 Pages 需要的额外文件。 */
fs.copyFileSync(path.join(ROOT, "readme.md"), path.join(OUT, "readme.md"));
fs.writeFileSync(path.join(OUT, ".nojekyll"), "");

const source = git(["rev-parse", "--short", "HEAD"], { cwd: ROOT }).trim();
const checkout = process.env.PUBLISH_DIR;
const isManaged = !checkout;

/** CI 模式用已检出的目录；本地模式新建临时仓库。 */
const workspace = checkout ? path.resolve(checkout) : fs.mkdtempSync(path.join(os.tmpdir(), "appp-gh-pages-"));

if (checkout && !fs.existsSync(path.join(workspace, ".git"))) {
	fail(`PUBLISH_DIR 不是一个 git 仓库：${workspace}`);
}

try {
	if (isManaged) {
		const remote = process.env.PUBLISH_REMOTE || git(["remote", "get-url", "origin"], { cwd: ROOT }).trim();
		if (!remote) {
			fail("拿不到远端地址，请设置 PUBLISH_REMOTE");
		}
		git(["init", "-q", "-b", BRANCH], { cwd: workspace });
		git(["remote", "add", "origin", remote], { cwd: workspace });

		// 沿用 gh-pages 原有历史，发布只是追加一次提交，而不是强推覆盖。
		git(["fetch", "-q", remote, BRANCH], { allowFailure: true, cwd: workspace });
		const hasHistory = git(["rev-parse", "--verify", "-q", "FETCH_HEAD"], { allowFailure: true, cwd: workspace }).trim() !== "";
		if (hasHistory) {
			git(["reset", "-q", "--hard", "FETCH_HEAD"], { cwd: workspace });
			console.log("[publish] 沿用 gh-pages 现有历史");
		} else {
			console.log("[publish] gh-pages 还没有历史，从空提交开始");
		}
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
		filter: item => {
			const name = path.basename(item);
			return name !== ".DS_Store" && name !== "dev";
		},
		recursive: true
	});

	git(["add", "-A"], { cwd: workspace });

	// 内容没有变化就不产生空提交。
	const changes = git(["status", "--porcelain"], { cwd: workspace }).trim();
	if (changes) {
		git([
			"-c", "user.name=appp-bot",
			"-c", "user.email=appp-bot@users.noreply.github.com",
			"commit", "-q", "-m", `deploy: publish static site (${source})`
		], { cwd: workspace });
		git(["push", "origin", `HEAD:${BRANCH}`], { cwd: workspace });
		console.log(`[publish] 已提交并推送（来源 ${source}）`);
	} else {
		console.log("[publish] 产物与 gh-pages 一致，跳过提交");
	}

	const files = git(["ls-tree", "-r", "--name-only", "HEAD"], { allowFailure: true, cwd: workspace }).trim().split("\n").filter(Boolean).length;
	console.log(`[publish] gh-pages 当前 ${files} 个文件`);
} catch (error) {
	fail(`发布失败：${(error as Error).message}`);
} finally {
	// 只清理自己创建的临时目录，不碰 CI 检出的目录。
	if (isManaged) {
		fs.rmSync(workspace, { force: true, recursive: true });
	}
}
