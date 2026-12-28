"use client";

import LinkedinProfileLink from "./LinkedinProfileLink";
import { getAuthorLinkedinUrl, getReviewerLinkedinUrl } from "@/utils/blogAuthorLinks";

export default function AuthorAbout({ author = {}, reviewer = null }) {
    const name = author?.name || "Weekend UX";
    const designation = author?.designation || "Senior Product Designer";
    const bio = author?.bio || "We help aspiring designers build real-world skills through hands-on weekend workshops, expert mentorship, and industry-ready projects.";
    const avatarUrl = author?.avatar || null;
    const authorLinkedinUrl = getAuthorLinkedinUrl(author);

    const hasReviewer = Boolean(reviewer && reviewer.name && reviewer.name.trim());
    const reviewerName = reviewer?.name?.trim();
    const reviewerDesignation = reviewer?.designation || "Subject Matter Expert";
    const reviewerBio = reviewer?.bio || "";
    const reviewerAvatarUrl = reviewer?.avatar || null;
    const reviewerLinkedinUrl = getReviewerLinkedinUrl(reviewer);

    return (
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-neutral-200 shadow-[0_1px_4px_rgba(0,0,0,0.04)]">
            {/* Card Main Title */}
            <h3 className="font-Barlow font-bold text-2xl text-[#1C1C1C] mb-3 sm:mb-3.5">
                {hasReviewer ? "About the authors" : "About the author"}
            </h3>

            {hasReviewer ? (
                /* Two-column layout matching screenshot */
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-10 lg:gap-14">
                    {/* Column 1: Author */}
                    <div>
                        {/* Author Header */}
                        <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3.5 min-w-0 flex-1">
                                <div className="relative flex h-12 w-12 sm:h-13 sm:w-13 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#1C1C1C]/10 ring-2 ring-official ring-offset-2 ring-offset-white">
                                    {avatarUrl ? (
                                        <img
                                            src={avatarUrl}
                                            alt={`${name} profile`}
                                            width={52}
                                            height={52}
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <svg className="h-6 w-6 text-black" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v1.2c0 .7.5 1.2 1.2 1.2h16.8c.7 0 1.2-.5 1.2-1.2v-1.2c0-3.2-6.4-4.8-9.6-4.8z" />
                                        </svg>
                                    )}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <h4 className="font-Barlow font-bold text-base sm:text-lg text-[#1C1C1C] leading-snug truncate">
                                        {name}
                                    </h4>
                                    <p className="text-xs sm:text-[13px] text-gray-500 font-medium mt-0.5">
                                        Written by · {designation}
                                    </p>
                                </div>
                            </div>
                            <LinkedinProfileLink href={authorLinkedinUrl} name={name} />
                        </div>

                        {/* Author Bio */}
                        <p className="mt-4 text-sm text-gray-600 leading-relaxed font-normal">
                            {bio}
                        </p>
                    </div>

                    {/* Column 2: Reviewer */}
                    <div>
                        {/* Reviewer Header */}
                        <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3.5 min-w-0 flex-1">
                                <div className="relative flex h-12 w-12 sm:h-13 sm:w-13 shrink-0 items-center justify-center overflow-hidden rounded-full bg-emerald-50 ring-2 ring-official ring-offset-2 ring-offset-white">
                                    {reviewerAvatarUrl ? (
                                        <img
                                            src={reviewerAvatarUrl}
                                            alt={`${reviewerName} profile`}
                                            width={52}
                                            height={52}
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <svg className="h-6 w-6 text-emerald-800" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v1.2c0 .7.5 1.2 1.2 1.2h16.8c.7 0 1.2-.5 1.2-1.2v-1.2c0-3.2-6.4-4.8-9.6-4.8z" />
                                        </svg>
                                    )}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <h4 className="font-Barlow font-bold text-base sm:text-lg text-[#1C1C1C] leading-snug truncate">
                                        {reviewerName}
                                    </h4>
                                    <p className="text-xs sm:text-[13px] text-gray-500 font-medium mt-0.5">
                                        Reviewed by · {reviewerDesignation}
                                    </p>
                                </div>
                            </div>
                            <LinkedinProfileLink href={reviewerLinkedinUrl} name={reviewerName} />
                        </div>

                        {/* Reviewer Bio */}
                        <p className="mt-4 text-sm text-gray-600 leading-relaxed font-normal">
                            {reviewerBio || `${reviewerName} is an experienced industry specialist and mentor reviewing content quality, curriculum relevance, and technical accuracy.`}
                        </p>
                    </div>
                </div>
            ) : (
                /* Single author layout */
                <div>
                    <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3.5 min-w-0 flex-1">
                            <div className="relative flex h-12 w-12 sm:h-13 sm:w-13 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#1C1C1C]/10 ring-2 ring-official ring-offset-2 ring-offset-white">
                                {avatarUrl ? (
                                    <img
                                        src={avatarUrl}
                                        alt={`${name} profile`}
                                        width={52}
                                        height={52}
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <svg className="h-6 w-6 text-black" fill="currentColor" viewBox="0 0 24 24">
                                        <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v1.2c0 .7.5 1.2 1.2 1.2h16.8c.7 0 1.2-.5 1.2-1.2v-1.2c0-3.2-6.4-4.8-9.6-4.8z" />
                                    </svg>
                                )}
                            </div>
                            <div className="min-w-0 flex-1">
                                <h4 className="font-Barlow font-bold text-base sm:text-lg text-[#1C1C1C] leading-snug">
                                    {name}
                                </h4>
                                <p className="text-xs sm:text-[13px] text-gray-500 font-medium mt-0.5">
                                    Written by · {designation}
                                </p>
                            </div>
                        </div>
                        <LinkedinProfileLink href={authorLinkedinUrl} name={name} />
                    </div>

                    <p className="mt-4 text-sm text-gray-600 leading-relaxed font-normal">
                        {bio}
                    </p>
                </div>
            )}
        </div>
    );
}
