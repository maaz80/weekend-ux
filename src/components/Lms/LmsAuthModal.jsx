"use client";

import AuthModal from "@/components/AuthModal";
import { useLmsAuth } from "@/context/LmsAuthContext";
import { lmsLoginUser, lmsSendAuthOTP } from "@/utils/lmsApi";

export default function LmsAuthModal({ isOpen, onClose, onAuthSuccess }) {
     const { refreshLmsUser } = useLmsAuth();

     return (
          <AuthModal
               isOpen={isOpen}
               onClose={onClose}
               onAuthSuccess={onAuthSuccess}
               sendOtpFn={lmsSendAuthOTP}
               loginFn={lmsLoginUser}
               onRefreshAuth={refreshLmsUser}
               allowSignup={false}
               requireCoursePurchase={true}
               portalBadge="Weekend UX • LMS Portal"
               loginTitle="LMS Portal Login"
               loginSubtitle="Sign in with your registered Weekend UX email to access Community & Classroom."
               checkboxId="lms-auth-agree-terms"
          />
     );
}
