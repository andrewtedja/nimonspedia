import { AdminLayout } from "@/components/layout/AdminLayout";

export default function GlobalSettingsPage() {
	return (
		<AdminLayout>
			<div className="p-6 md:p-8">
				<div className="mb-6">
					<h1 className="text-2xl font-bold">Global Settings</h1>
					<p className="text-sm text-neutral-500 mt-1">
						Manage system-wide feature flags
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
						<FlagCard
							title="Checkout"
							description="Allow users to checkout items"
							isEnabled={true}
						/>
						<FlagCard
							title="Chat"
							description="Allow users to use chat feature"
							isEnabled={true}
						/>
						<FlagCard
							title="Auction"
							description="Allow users to participate in auctions"
							isEnabled={true}
						/>
					</div>
				</div>
			</div>
		</AdminLayout>
	);
}

function FlagCard({ title, description, isEnabled }) {
	return (
		<div className="p-4 border rounded ">
			<div className="flex items-start justify-between mb-2">
				<div>
					<h3 className="text-sm font-bold">{title}</h3>
					<p className="text-xs text-neutral-500 mt-1">{description}</p>
				</div>
				<div
					className={`relative inline-flex h-6 w-11 items-center rounded-full ${
						isEnabled ? "bg-[#03AC0E]" : "bg-neutral-300"
					} cursor-pointer`}
				>
					<span
						className={`inline-block h-4 w-4 rounded-full bg-white ${
							isEnabled ? "translate-x-6" : "translate-x-1"
						}`}
					/>
				</div>
			</div>
		</div>
	);
}
