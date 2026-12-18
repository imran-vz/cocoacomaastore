"use client";

import { useId, useState } from "react";

import { FormError } from "@/components/ui/form-error";
import { useReactiveButton } from "@/components/ui/reactive-button";
import { authClient, authFailureMessage, authRequest } from "@/features/access/auth-client";
import { PASSWORD_HINT, PASSWORD_LENGTH, passwordSchema } from "@/features/access/password";
import { PasswordField } from "@/features/access/password-field";

/** Changes the signed-in user's password and signs out their other sessions. */
export function ChangePasswordForm() {
	const currentId = useId();
	const newId = useId();
	const confirmId = useId();
	const [currentPassword, setCurrentPassword] = useState("");
	const [newPassword, setNewPassword] = useState("");
	const [confirmPassword, setConfirmPassword] = useState("");
	const [error, setError] = useState<string | null>(null);
	const [passwordButton, SaveButton] = useReactiveButton({
		label: "Change password",
		loading: { label: "Changing password…" },
		success: { label: "Password changed" },
	});

	const handleChangePassword = async (e: React.FormEvent) => {
		e.preventDefault();
		if (passwordButton.status !== "idle") return;

		const invalidPassword = passwordSchema.safeParse(newPassword).error?.issues[0]?.message;
		if (invalidPassword) {
			setError(invalidPassword);
			return;
		}
		if (currentPassword === newPassword) {
			setError("New password must be different from current password");
			return;
		}

		setError(null);
		const token = passwordButton.setLoading();
		const outcome = await authRequest(
			authClient.changePassword({ currentPassword, newPassword, revokeOtherSessions: true }),
		);
		if (!outcome.ok) {
			if (passwordButton.reset({ token })) setError(authFailureMessage(outcome, "Failed to change password"));
			return;
		}
		if (passwordButton.setSuccess(undefined, { token })) {
			setCurrentPassword("");
			setNewPassword("");
			setConfirmPassword("");
		}
	};

	const mismatch = Boolean(newPassword && confirmPassword && newPassword !== confirmPassword);

	return (
		<form onSubmit={handleChangePassword} className="surface-card space-y-4 p-4 md:p-5">
			<PasswordField
				id={currentId}
				label="Current password"
				value={currentPassword}
				onChange={setCurrentPassword}
				autoComplete="current-password"
			/>
			<PasswordField
				id={newId}
				label="New password"
				value={newPassword}
				onChange={setNewPassword}
				autoComplete="new-password"
				minLength={PASSWORD_LENGTH.min}
				hint={PASSWORD_HINT}
			/>
			<PasswordField
				id={confirmId}
				label="Confirm new password"
				value={confirmPassword}
				onChange={setConfirmPassword}
				autoComplete="new-password"
				minLength={PASSWORD_LENGTH.min}
				invalid={mismatch}
				hint={mismatch ? "Passwords do not match" : undefined}
				hintTone="error"
			/>

			<FormError>{error}</FormError>
			<SaveButton
				type="submit"
				size="lg"
				className="w-full md:w-auto"
				disabled={!currentPassword || !newPassword || !confirmPassword || newPassword !== confirmPassword}
			/>
		</form>
	);
}
