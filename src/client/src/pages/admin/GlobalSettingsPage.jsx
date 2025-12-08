import { AdminLayout } from "@/components/layout/AdminLayout";
import {
	useGlobalFlags,
	useUpdateGlobalFlag,
} from "@/features/admin/hooks/useGlobalFlags";
import Toast from "@/components/ui/Toast";
import { useToast } from "@/hooks/useToast";

export default function GlobalSettingsPage() {
	const { data: flags, isLoading } = useGlobalFlags();
	const updateMutation = useUpdateGlobalFlag();
	const { toast, showToast, hideToast } = useToast();

	const handleToggle = (featureName, currentValue) => {
		updateMutation.mutate(
			{
				featureName,
				isEnabled: !currentValue,
			},
			{
				onSuccess: () => {
					showToast("Feature flag updated successfully");
				},
				onError: (error) => {
					showToast(error.message || "Failed to update feature flag", "error");
				},
			}
		);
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

					<div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-4">
						{isLoading ? (
							<div>Loading...</div>
						) : (
							flags?.map((flag) => {
								const display = getFlagDisplay(flag.feature_name);
								return (
									<FlagCard
										key={flag.feature_name}
										title={display.title}
										description={display.description}
										isEnabled={flag.is_enabled}
										onToggle={() =>
											handleToggle(flag.feature_name, flag.is_enabled)
										}
										isLoading={updateMutation.isPending}
									/>
								);
							})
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

function FlagCard({ title, description, isEnabled, onToggle, isLoading }) {
	return (
		<div className="p-4 border rounded">
			<div className="flex items-start justify-between mb-2">
				<div>
					<h3 className="text-sm font-bold">{title}</h3>
					<p className="text-xs text-neutral-500 mt-1">{description}</p>
				</div>
				<button
					onClick={onToggle}
					disabled={isLoading}
					className={`relative inline-flex h-6 w-11 items-center rounded-full ${
						isEnabled ? "bg-[#03AC0E]" : "bg-neutral-300"
					} ${isLoading ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
				>
					<span
						className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
							isEnabled ? "translate-x-6" : "translate-x-1"
						}`}
					/>
				</button>
			</div>
		</div>
	);
}
