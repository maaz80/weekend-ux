"use client";

import LinkedinProfileLink from "./LinkedinProfileLink";
import { getAuthorLinkedinUrl, getReviewerLinkedinUrl } from "@/utils/blogAuthorLinks";

export default function AuthorWrittenBy({ author = {}, reviewer = null }) {
    const name = author?.name || "Weekend UX";
    const avatarUrl = author?.avatar || null;
    const authorLinkedinUrl = getAuthorLinkedinUrl(author);

    const hasReviewer = Boolean(reviewer && reviewer.name && reviewer.name.trim());
    const reviewerName = reviewer?.name?.trim();
    const reviewerAvatarUrl = reviewer?.avatar || null;
    const reviewerLinkedinUrl = getReviewerLinkedinUrl(reviewer);

    return (
        <div className="flex flex-wrap items-center gap-x-8 sm:gap-x-12 gap-y-4 py-2">
            {/* Written By */}
            <div className="flex items-center gap-3">
                <div className="relative flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#1C1C1C]/10 ring-2 ring-official ring-offset-2 ring-offset-[#F8F6EE]">
                    {avatarUrl ? (
                        <img
                            src={avatarUrl}
                            alt={name}
                            width={48}
                            height={48}
                            className="h-full w-full object-cover"
                        />
                    ) : (
                        <svg className="h-6 w-6 text-black" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v1.2c0 .7.5 1.2 1.2 1.2h16.8c.7 0 1.2-.5 1.2-1.2v-1.2c0-3.2-6.4-4.8-9.6-4.8z" />
                        </svg>
                    )}
                </div>
                <div className="flex items-center flex-wrap gap-x-2 text-[15px] sm:text-base">
                    <span className="text-gray-600 font-normal">
                        Written By
                    </span>
                    <span className="font-Barlow font-bold text-[#1C1C1C]">
                        {name}
                    </span>
                    <LinkedinProfileLink href={authorLinkedinUrl} name={name} size="sm" />
                </div>
            </div>

            {/* Reviewed By */}
            {hasReviewer && (
                <div className="flex items-center gap-3">
                    <div className="relative flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-emerald-50 ring-2 ring-official ring-offset-2 ring-offset-[#F8F6EE]">
                        {reviewerAvatarUrl ? (
                            <img
                                src={reviewerAvatarUrl}
                                alt={reviewerName}
                                width={48}
                                height={48}
                                className="h-full w-full object-cover"
                            />
                        ) : (
                            <svg className="h-6 w-6 text-official" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v1.2c0 .7.5 1.2 1.2 1.2h16.8c.7 0 1.2-.5 1.2-1.2v-1.2c0-3.2-6.4-4.8-9.6-4.8z" />
                            </svg>
                        )}
                    </div>
                    <div className="flex items-center flex-wrap gap-x-2 text-[15px] sm:text-base">
                        <span className="text-gray-600 font-normal">
                            Reviewed by
                        </span>
                        <span className="font-Barlow font-bold text-[#1C1C1C]">
                            {reviewerName}
                        </span>
                        <LinkedinProfileLink href={reviewerLinkedinUrl} name={reviewerName} size="sm" />
                    </div>
                </div>
            )}
        </div>
    );
}
