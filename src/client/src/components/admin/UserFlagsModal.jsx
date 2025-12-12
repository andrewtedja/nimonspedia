import { useState, useEffect } from "react";
import { axiosNode } from "@/lib/axios";

export function UserFlagsModal({ isOpen, onClose, user, onSuccess }) {
	const [flags, setFlags] = useState({
		checkout_enabled: { enabled: true, reason: "" },
		chat_enabled: { enabled: true, reason: "" },
		auction_enabled: { enabled: true, reason: "" },
	});
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");

	useEffect(() => {
		if (isOpen && user) {
			fetchFlags();
		}
	}, [isOpen, user]);

	const fetchFlags = async () => {
		try {
			const res = await axiosNode.get(`/admin/users/${user.user_id}/flags`);
			const userFlags = res.data.data;

			const updated = { ...flags };
			userFlags.forEach((flag) => {
				updated[flag.feature_name] = {
					enabled: flag.is_enabled,
					reason: flag.reason || "",
				};
			});
			setFlags(updated);
		} catch (err) {
			setError("Failed to load flags");
		}
	};

	const toggle = (name) => {
		setFlags((prev) => ({
			...prev,
			[name]: { ...prev[name], enabled: !prev[name].enabled },
		}));
	};

	const updateReason = (name, reason) => {
		setFlags((prev) => ({
			...prev,
			[name]: { ...prev[name], reason },
		}));
	};

	// ini langsung 3
	const save = async (e) => {
		e.preventDefault();
		setError("");

		for (const [name, data] of Object.entries(flags)) {
			if (!data.enabled && (!data.reason || data.reason.trim().length < 10)) {
				setError(
					`Reason for ${name.replace(
						"_enabled",
						""
					)} must be at least 10 characters`
				);
				return;
			}
		}

		setLoading(true);

		try {
			const flagsArray = Object.entries(flags).map(([feature_name, data]) => ({
				feature_name,
				is_enabled: data.enabled,
				reason: data.enabled ? null : data.reason,
			}));

			await axiosNode.put(`/admin/users/${user.user_id}/flags`, {
				flags: flagsArray,
			});
			if (onSuccess) onSuccess();
			onClose();
		} catch (err) {
			setError(err.response?.data?.message || "Failed to update");
		} finally {
			setLoading(false);
		}
	};

	// Check if save button should be disabled
	const canSave = () => {
		for (const data of Object.values(flags)) {
			if (!data.enabled && (!data.reason || data.reason.trim().length < 10)) {
				return false;
			}
		}
		return true;
	};

	if (!isOpen) return null;

	return (
		<div className="fixed inset-0 z-50 flex items-center justify-center">
			<div className="absolute inset-0 bg-black/50" onClick={onClose} />

			<div className="relative bg-white rounded max-w-lg w-full mx-4 max-h-[90vh] overflow-y-auto">
				<div className="bg-white border-b px-6 py-4 flex items-center justify-between">
					<div>
						<h2 className="text-xl font-bold">Manage Feature Flags</h2>
						<p className="text-sm text-slate-500">User: {user?.name}</p>
					</div>
					<button
						onClick={onClose}
						className="text-2xl hover:bg-slate-100 rounded px-2"
					>
						×
					</button>
				</div>

				<form onSubmit={save} className="p-6">
					{error && (
						<div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-sm text-red-700">
							{error}
						</div>
					)}

					<div className="space-y-4">
						{Object.entries(flags).map(([name, data]) => (
							<div
								key={name}
								className={`p-4 border rounded ${
									!data.enabled ? "bg-red-50 border-red-300" : ""
								}`}
							>
								<div className="flex items-center justify-between mb-3">
									<span className="font-semibold capitalize">
										{name.replace("_enabled", "")}
									</span>
									<button
										type="button"
										onClick={() => toggle(name)}
										className={`h-6 w-11 rounded-full flex items-center ${
											data.enabled
												? "bg-green-500 justify-end"
												: "bg-red-400 justify-start"
										}`}
									>
										<span className="h-4 w-4 rounded-full bg-white mx-1" />
									</button>
								</div>

								{!data.enabled && (
									<div className="space-y-2">
										<textarea
											value={data.reason}
											onChange={(e) => updateReason(name, e.target.value)}
											placeholder="Reason for disabling (min 10 characters)..."
											rows={2}
											className="w-full px-3 py-2 text-sm border rounded focus:outline-none focus:ring-2 focus:ring-green-500"
										/>
										{data.reason.length > 0 && data.reason.length < 10 && (
											<p className="text-xs text-red-600">
												{10 - data.reason.length} more characters required
											</p>
										)}
									</div>
								)}
							</div>
						))}
					</div>

					<div className="mt-6 flex gap-3">
						<button
							type="button"
							onClick={onClose}
							disabled={loading}
							className="flex-1 px-4 py-2 border rounded hover:bg-slate-100 disabled:opacity-50"
						>
							Cancel
						</button>
						<button
							type="submit"
							disabled={loading || !canSave()}
							className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded disabled:opacity-50 disabled:cursor-not-allowed"
						>
							{loading ? "Saving..." : "Save"}
						</button>
					</div>
				</form>
			</div>
		</div>
	);
}
