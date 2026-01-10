export default function DashboardPage() {
    return (
        <div className="p-8 max-w-7xl mx-auto space-y-8">
            {/* Header */}
            <div className="glass-panel p-6 flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gradient">Brivas Dashboard</h1>
                    <p className="text-gray-400">Unified Platform Overview</p>
                </div>
                <div className="flex gap-4">
                    <div className="text-right">
                        <div className="text-sm text-gray-400">System Status</div>
                        <div className="text-green-400 font-medium flex items-center gap-2">
                            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                            Operational
                        </div>
                    </div>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                    { label: "Active Sessions", value: "1,234", trend: "+12%" },
                    { label: "Throughput", value: "45K TPS", trend: "+5%" },
                    { label: "Avg Latency", value: "12ms", trend: "-2ms" },
                    { label: "Active Nodes", value: "120", trend: "0" },
                ].map((stat, i) => (
                    <div key={i} className="glass-card p-6">
                        <div className="text-gray-400 text-sm">{stat.label}</div>
                        <div className="text-2xl font-bold mt-2">{stat.value}</div>
                        <div className="text-green-400 text-xs mt-1">{stat.trend} vs last hour</div>
                    </div>
                ))}
            </div>

            {/* Main Content Area */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Activity Feed */}
                <div className="glass-panel p-6 lg:col-span-2">
                    <h2 className="text-xl font-semibold mb-4">Real-time Activity</h2>
                    <div className="space-y-4">
                        {[1, 2, 3, 4, 5].map((_, i) => (
                            <div key={i} className="flex items-center gap-4 p-3 hover:bg-white/5 rounded-lg transition-colors">
                                <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400">
                                    ⚡
                                </div>
                                <div className="flex-1">
                                    <div className="font-medium">System Scaling Event</div>
                                    <div className="text-sm text-gray-400">Auto-scaled worker nodes in region EU-WEST-1</div>
                                </div>
                                <div className="text-xs text-gray-500">2 min ago</div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* AI Insights */}
                <div className="glass-panel p-6 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                        <svg width="100" height="100" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z" />
                        </svg>
                    </div>
                    <h2 className="text-xl font-semibold mb-4 text-purple-400">AIOps Insights</h2>
                    <div className="space-y-4">
                        <div className="glass-card p-4 border-l-4 border-yellow-500 bg-yellow-500/10">
                            <div className="font-medium text-yellow-200">Latency Anomaly Detected</div>
                            <div className="text-sm text-yellow-200/70 mt-1">
                                Unusual spikes in Payment Gateway. Automated remediation triggered.
                            </div>
                        </div>
                        <div className="glass-card p-4 border-l-4 border-green-500 bg-green-500/10">
                            <div className="font-medium text-green-200">Optimization Complete</div>
                            <div className="text-sm text-green-200/70 mt-1">
                                Database compaction finished successfully. Storage reclaimed: 12GB.
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
