"use client";
import type { JSX } from "react";
import React, { useState } from "react";
import { useTranslations } from "next-intl";

import { cn } from "@/utils/cn";

type FieldName = "companyName" | "contactName" | "email" | "country" | "productInterest" | "orderVolume" | "message";

const TEXT_FIELDS: Array<{ autoComplete: string; name: FieldName; placeholder?: string; type: string }> = [
	{ autoComplete: "organization", name: "companyName", type: "text" },
	{ autoComplete: "name", name: "contactName", type: "text" },
	{ autoComplete: "email", name: "email", type: "email" },
	{ autoComplete: "country-name", name: "country", type: "text" }
];

const OPTION_FIELDS: Array<{ name: FieldName; placeholderKey: string }> = [
	{ name: "productInterest", placeholderKey: "productInterestPlaceholder" },
	{ name: "orderVolume", placeholderKey: "orderVolumePlaceholder" }
];

const REQUIRED_FIELDS: FieldName[] = ["companyName", "contactName", "email", "country", "productInterest", "message"];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * 询价表单。
 *
 * 站点是纯静态导出（GitHub Pages），没有后端可以接收表单，
 * 所以提交时用 mailto 打开访客的邮件客户端，内容已经拼好，访客确认后直接发送。
 */
export function EnquiryForm(): JSX.Element {
	const form = useTranslations("home.contact.form");
	const [status, setStatus] = useState<"idle" | "done" | "error">("idle");
	const [feedback, setFeedback] = useState("");

	const handleSubmit = (event: React.FormEvent<HTMLFormElement>): void => {
		event.preventDefault();
		const data = new FormData(event.currentTarget);
		const value = (name: FieldName): string => String(data.get(name) ?? "").trim();

		if (REQUIRED_FIELDS.some(name => !value(name))) {
			setStatus("error");
			setFeedback(form("missing"));
			return;
		}

		if (!EMAIL_PATTERN.test(value("email"))) {
			setStatus("error");
			setFeedback(form("invalidEmail"));
			return;
		}

		const subject = `${form("emailSubject")} — ${value("companyName")}`;
		const body = [
			`${form("companyName")}: ${value("companyName")}`,
			`${form("contactName")}: ${value("contactName")}`,
			`${form("email")}: ${value("email")}`,
			`${form("country")}: ${value("country")}`,
			`${form("productInterest")}: ${value("productInterest")}`,
			`${form("orderVolume")}: ${value("orderVolume") || "—"}`,
			"",
			value("message")
		].join("\n");

		setStatus("done");
		setFeedback(form("mailOpened"));
		window.location.href = `mailto:${form("emailAddress")}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
	};

	return (
		<form className={cn("space-y-5")} noValidate onSubmit={handleSubmit}>
			<div className={cn("grid gap-5 sm:grid-cols-2")}>
				{TEXT_FIELDS.map(field => (
					<label key={field.name} className={cn("flex flex-col gap-2")}>
						<span className={cn("text-xs font-medium uppercase tracking-[var(--appp-track-field)] text-primary/60")}>
							{form(field.name)}
						</span>
						<input
							autoComplete={field.autoComplete}
							className={cn("w-full rounded-xl border border-primary/12 bg-base-100 px-4 py-3 text-sm text-primary transition-colors duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] placeholder:text-primary/30 focus:border-secondary focus:outline-none")}
							name={field.name}
							type={field.type}
							required
						/>
					</label>
				))}
			</div>
			{OPTION_FIELDS.map(field => (
				<label key={field.name} className={cn("flex flex-col gap-2")}>
					<span className={cn("text-xs font-medium uppercase tracking-[var(--appp-track-field)] text-primary/60")}>
						{form(field.name)}
					</span>
					<input
						className={cn("w-full rounded-xl border border-primary/12 bg-base-100 px-4 py-3 text-sm text-primary transition-colors duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] placeholder:text-primary/30 focus:border-secondary focus:outline-none")}
						name={field.name}
						placeholder={form(field.placeholderKey)}
						required={field.name === "productInterest"}
						type="text"
					/>
				</label>
			))}
			<label className={cn("flex flex-col gap-2")}>
				<span className={cn("text-xs font-medium uppercase tracking-[var(--appp-track-field)] text-primary/60")}>
					{form("message")}
				</span>
				<textarea
					className={cn("w-full resize-y rounded-xl border border-primary/12 bg-base-100 px-4 py-3 text-sm text-primary transition-colors duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] placeholder:text-primary/30 focus:border-secondary focus:outline-none")}
					name="message"
					placeholder=""
					rows={5}
					required
				/>
			</label>
			<button
				className={cn("group inline-flex w-full items-center justify-center gap-3 rounded-full bg-primary py-4 text-sm font-medium text-primary-content transition-all duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] hover:bg-ink-deep active:scale-[0.99]")}
				type="submit"
			>
				{form("submit")}
				<span className={cn("flex size-7 items-center justify-center rounded-full bg-secondary text-secondary-content transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-1")}>
					<svg
						className={cn("size-3.5")}
						fill="none"
						stroke="currentColor"
						strokeWidth="2"
						viewBox="0 0 24 24"
					>
						<path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
					</svg>
				</span>
			</button>
			<p className={cn("text-xs text-primary/45")}>
				{form("mailHint")}
			</p>
			{feedback
				? (
					<p
						className={cn(
							"rounded-xl border px-4 py-3 text-sm leading-relaxed",
							status === "done"
								? "border-success/30 bg-success/8 text-success"
								: "border-error/30 bg-error/8 text-error"
						)}
						role="status"
					>
						{feedback}
					</p>
				)
				: null}
			<p className={cn("text-xs text-primary/45")}>
				{form("fallback")}{" "}
				<a
					className={cn("text-primary/70 underline decoration-secondary underline-offset-4 hover:text-secondary")}
					href={`mailto:${form("emailAddress")}?subject=${encodeURIComponent(form("emailSubject"))}`}
				>
					{form("emailAddress")}
				</a>
			</p>
		</form>
	);
}
