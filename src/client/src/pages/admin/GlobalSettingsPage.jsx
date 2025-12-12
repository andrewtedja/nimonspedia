import { AdminLayout } from "@/components/layout/AdminLayout";
import {
	useGlobalFlags,
	useUpdateGlobalFlag,
} from "@/features/admin/hooks/useGlobalFlags";
import Toast from "@/components/ui/Toast";
import { useToast } from "@/hooks/useToast";
import { useState } from "react";

export default function GlobalSettingsPage() {
	const { data: flags, isLoading } = useGlobalFlags();
	const updateMutation = useUpdateGlobalFlag();
	const { toast, showToast, hideToast } = useToast();
	const [editingFlag, setEditingFlag] = useState(null);
	const [reason, setReason] = useState("");

	const handleToggle = (featureName, currentValue) => {
		if (currentValue) {
			setEditingFlag(featureName);
			setReason("");
		} else {
			updateMutation.mutate(
				{
					featureName,
					isEnabled: true,
					reason: null,
				},
				{
					onSuccess: () => {
						showToast("Feature flag enabled successfully", "success");
					},
					onError: (error) => {
						showToast(
							error.message || "Failed to update feature flag",
							"error"
						);
					},
				}
			);
		}
	};

	const handleSaveDisable = (featureName) => {
		if (reason.length < 20) {
			showToast("Reason must be at least 20 characters", "error");
			return;
		}

		updateMutation.mutate(
			{
				featureName,
				isEnabled: false,
				reason,
			},
			{
				onSuccess: () => {
					showToast("Feature flag disabled successfully", "success");
					setEditingFlag(null);
					setReason("");
				},
				onError: (error) => {
					showToast(error.message || "Failed to update feature flag", "error");
				},
			}
		);
	};

	const handleCancelEdit = () => {
		setEditingFlag(null);
		setReason("");
	};

	const getFlagDisplay = (featureName) => {
		const displays = {
			checkout_enabled: {
				title: "Checkout",
				description: "Allow users to checkout items",
			},
			chat_enabled: {
				title: "Chat",
				description: "Allow users to use chat feature",
			},
			auction_enabled: {
				title: "Auction",
				description: "Allow users to participate in auctions",
			},
		};
		return displays[featureName] || { title: featureName, description: "" };
	};

	return (
		<AdminLayout>
			<div className="p-6 md:p-8">
				<div className="mb-6">
					<h1 className="text-2xl font-bold">Global Settings</h1>
					<p className="text-sm text-neutral-500 mt-1">
						Manage global feature flags
					</p>
				</div>

				<div className="bg-white rounded border">
					<div className="p-4 border-b">
						<h2 className="font-bold">Global Feature Flags</h2>
						<p className="text-sm text-neutral-500 mt-1">
							Control feature availability for all users
						</p>
					</div>

					<div className="p-6">
						{isLoading ? (
							<div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
								{[1, 2, 3].map((i) => (
									<div key={i} className="p-4 border rounded animate-pulse">
										<div className="h-4 bg-slate-200 rounded w-3/4 mb-2"></div>
										<div className="h-3 bg-slate-200 rounded w-1/2"></div>
									</div>
								))}
							</div>
						) : !flags || flags.length === 0 ? (
							<div className="text-center py-12 text-slate-500">
								No global feature flags found
							</div>
						) : (
							<div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
								{flags.map((flag) => {
									const display = getFlagDisplay(flag.feature_name);
									const isEditing = editingFlag === flag.feature_name;
									return (
										<FlagCard
											key={flag.feature_name}
											title={display.title}
											description={display.description}
											isEnabled={flag.is_enabled}
											reason={flag.reason}
											isEditing={isEditing}
											onToggle={() =>
												handleToggle(flag.feature_name, flag.is_enabled)
											}
											onSave={() => handleSaveDisable(flag.feature_name)}
											onCancel={handleCancelEdit}
											reasonValue={reason}
											onReasonChange={setReason}
											isLoading={updateMutation.isPending}
										/>
									);
								})}
							</div>
						)}
					</div>
				</div>
			</div>
			{toast && (
				<Toast message={toast.message} type={toast.type} onClose={hideToast} />
			)}
		</AdminLayout>
	);
}

function FlagCard({
	title,
	description,
	isEnabled,
	reason,
	isEditing,
	onToggle,
	onSave,
	onCancel,
	reasonValue,
	onReasonChange,
	isLoading,
}) {
	return (
		<div
			className={`p-4 border rounded ${
				!isEnabled ? "bg-red-50 border-red-300" : ""
			}`}
		>
			<div className="flex items-start justify-between mb-3">
				<div className="flex-1">
					<h3 className="text-sm font-bold">{title}</h3>
					<p className="text-xs text-neutral-500 mt-1">{description}</p>
				</div>
				<button
					onClick={onToggle}
					disabled={isLoading || isEditing}
					className={`relative inline-flex h-6 w-11 items-center rounded-full flex-shrink-0 ${
						isEnabled ? "bg-[#03AC0E]" : "bg-red-400"
					} ${
						isLoading || isEditing
							? "opacity-50 cursor-not-allowed"
							: "cursor-pointer"
					}`}
				>
					<span
						className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
							isEnabled ? "translate-x-6" : "translate-x-1"
						}`}
					/>
				</button>
			</div>

			{/* Display current reason if disabled */}
			{!isEnabled && !isEditing && reason && (
				<div className="mt-3 p-2 bg-white border border-red-200 rounded">
					<p className="text-xs font-semibold text-red-700 mb-1">Reason:</p>
					<p className="text-xs text-slate-600">{reason}</p>
				</div>
			)}

			{/* Reason input when disabling */}
			{isEditing && (
				<div className="mt-3 space-y-2">
					<textarea
						value={reasonValue}
						onChange={(e) => onReasonChange(e.target.value)}
						placeholder="Enter reason for disabling (min 20 characters)..."
						rows={3}
						className="w-full px-3 py-2 text-sm border rounded focus:outline-none focus:ring-2 focus:ring-[#03AC0E]"
					/>
					<div className="flex gap-2">
						<button
							onClick={onCancel}
							disabled={isLoading}
							className="flex-1 px-3 py-1.5 text-sm border rounded hover:bg-slate-100 disabled:opacity-50"
						>
							Cancel
						</button>
						<button
							onClick={onSave}
							disabled={isLoading || reasonValue.length < 20}
							className="flex-1 px-3 py-1.5 text-sm bg-red-600 hover:bg-red-700 text-white rounded disabled:opacity-50 disabled:cursor-not-allowed"
						>
							{isLoading ? "Saving..." : "Disable"}
						</button>
					</div>
					{reasonValue.length > 0 && reasonValue.length < 20 && (
						<p className="text-xs text-red-600">
							{20 - reasonValue.length} more characters required
						</p>
					)}
				</div>
			)}

			{/* Status indicator */}
			<div className="mt-3">
				<span
					className={`inline-block px-2 py-1 text-xs font-medium rounded ${
						isEnabled
							? "bg-green-100 text-green-700"
							: "bg-red-100 text-red-700"
					}`}
				>
					{isEnabled ? "Enabled" : "Disabled"}
				</span>
			</div>
		</div>
	);
}
