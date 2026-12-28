"use client";

import { ChevronRight } from "lucide-react";
import LinkedinProfileLink from "./LinkedinProfileLink";
import { getReviewerLinkedinUrl, getReviewerProfileUrl } from "@/utils/blogAuthorLinks";

export default function ReviewedByCard({ reviewer = null }) {
    const name = reviewer?.name?.trim();
    if (!name) return null;

    const designation = reviewer?.designation?.trim() || "";
    const bio = reviewer?.bio?.trim() || "";
    const avatarUrl = reviewer?.avatar?.trim() || "";
    const profileLink = getReviewerProfileUrl(reviewer);
    const linkedinUrl = getReviewerLinkedinUrl(reviewer);
    const isExternal = /^https?:\/\//i.test(profileLink);

    return (
        <div className="bg-white rounded-2xl border border-neutral-200 p-5 sm:p-7 shadow-[0_1px_4px_rgba(0,0,0,0.04)]">
            <div className="flex flex-col sm:flex-row items-start gap-4 sm:gap-6">
                {/* Reviewer Profile Photo */}
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full bg-neutral-100 ring-1 ring-neutral-200 flex items-center justify-center">
                    {avatarUrl ? (
                        <img
                            src={avatarUrl}
                            alt={`${name} profile`}
                            width={64}
                            height={64}
                            className="h-full w-full object-cover"
                        />
                    ) : (
                        <svg className="h-7 w-7 text-neutral-400" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v1.2c0 .7.5 1.2 1.2 1.2h16.8c.7 0 1.2-.5 1.2-1.2v-1.2c0-3.2-6.4-4.8-9.6-4.8z" />
                        </svg>
                    )}
                </div>

                {/* Reviewer Details */}
                <div className="min-w-0 flex-1 w-full">
                    <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                            <span className="block font-Barlow text-xs font-semibold uppercase tracking-[0.06em] text-neutral-500">
                                REVIEWED BY
                            </span>

                            <div className="mt-1">
                                {profileLink ? (
                                    <a
                                        href={profileLink}
                                        target={isExternal ? "_blank" : undefined}
                                        rel={isExternal ? "noopener noreferrer" : undefined}
                                        className="inline-flex items-center gap-1 font-Barlow font-bold text-lg text-[#1C1C1C] hover:text-orange-600 transition-colors leading-snug"
                                    >
                                        <span>{name}</span>
                                        <ChevronRight className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                                    </a>
                                ) : (
                                    <h4 className="font-Barlow font-bold text-lg text-[#1C1C1C] leading-snug">
                                        {name}
                                    </h4>
                                )}
                            </div>

                            {designation && (
                                <p className="mt-0.5 text-sm text-neutral-500 font-normal leading-snug">
                                    {designation}
                                </p>
                            )}
                        </div>

                        <LinkedinProfileLink href={linkedinUrl} name={name} />
                    </div>

                    {bio && (
                        <p className="mt-3 text-sm sm:text-[14.5px] text-neutral-600 leading-relaxed font-normal">
                            {bio}
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}
