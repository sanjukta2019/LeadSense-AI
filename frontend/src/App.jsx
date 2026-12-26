
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";
import { useEffect, useState } from "react";
import axios from "axios";
import {
  LayoutDashboard,
  Users,
  Activity, 
  BrainCircuit,
  Database,
  RefreshCw,
  Plus,
  
  MessageSquare,
  BarChart3,
  Settings,
  Search,
  Bell,
  TrendingUp,
  Target,    
  X,
  Mail,
  Phone,
  Building2,
  Menu,
} from "lucide-react";
import "./App.css";

const API = "https://leadsense-ai-backend.onrender.com";

function App() {
  const [leads, setLeads] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [analyticsError, setAnalyticsError] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activePage, setActivePage] = useState("Overview");
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [followUpChannel, setFollowUpChannel] = useState("whatsapp");
  const [selectedLeadId, setSelectedLeadId] = useState("");
  const [followUpResult, setFollowUpResult] = useState(null);
  const [followUpLoading, setFollowUpLoading] = useState(false);
  const [followUpError, setFollowUpError] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    message: "",
  });
  

  const [analyzingLeadId, setAnalyzingLeadId] = useState(null);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [analysisError, setAnalysisError] = useState("");

 const fetchLeads = async () => {
  try {
    setLoading(true);
    setError("");

    const response = await axios.get(`${API}/api/leads`);

    if (Array.isArray(response.data)) {
      setLeads(response.data);
    } else {
      setLeads([]);
      setError("Invalid response received from backend.");
    }

  } catch (error) {
    console.error("Fetch leads error:", error);

    setError(
      "Unable to connect to the backend. Make sure FastAPI is running on port 8000."
    );
  } finally {
    setLoading(false);
  }
};


const fetchAnalytics = async () => {
  try {
    setAnalyticsLoading(true);
    setAnalyticsError("");

    const response = await axios.get(
      `${API}/api/analytics/overview`
    );

    setAnalytics(response.data);

  } catch (err) {
    console.error("Analytics API error:", err);

    setAnalyticsError(
      err.response?.data?.detail ||
      "Unable to load analytics data."
    );

  } finally {
    setAnalyticsLoading(false);
  }
};



  const analyzeLead = async (leadId) => {
    try {
      setAnalyzingLeadId(leadId);
      setAnalysisError("");
      setAnalysisResult(null);

      const response = await axios.post(
        `${API}/api/leads/${leadId}/analyze`
      );
      console.log("HTTP STATUS:", response.status);
  console.log(
    "AI RESULT JSON:",
    JSON.stringify(response.data, null, 2)
  );
  console.log("RAW RESPONSE:", response.data); 

      setAnalysisResult(response.data);
      setActivePage("AI Intelligence");
    } catch (err) {
      setAnalysisError(
        err.response?.data?.detail || "AI analysis failed."
      );
    } finally {
      setAnalyzingLeadId(null);
    }
  };

  const generateFollowUp = async () => {
  if (!selectedLeadId) {
    setFollowUpError("Please select a lead.");
    return;
  }

  try {
    setFollowUpLoading(true);
    setFollowUpError("");
    setFollowUpResult(null);

    const response = await axios.post(
      `${API}/api/leads/${selectedLeadId}/follow-up/${followUpChannel}`
    );

    setFollowUpResult(response.data);

  } catch (err) {
    setFollowUpError(
      err.response?.data?.detail || "Unable to generate follow-up."
    );
  } finally {
    setFollowUpLoading(false);
  }
};

useEffect(() => {
  if (activePage === "Analytics") {
    fetchAnalytics();
  }
}, [activePage]);



  useEffect(() => {
  let cancelled = false;

  axios
    .get(`${API}/api/leads`)
    .then((response) => {
      if (!cancelled) {
        setLeads(Array.isArray(response.data) ? response.data : []);
      }
    })
    .catch(() => {
      if (!cancelled) {
        setError(
          "Unable to connect to the backend. Make sure FastAPI is running on port 8000."
        );
      }
    })
    .finally(() => {
      if (!cancelled) {
        setLoading(false);
      }
    });

  return () => {
    cancelled = true;
  };
}, []);

    

  const addLead = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      await axios.post(`${API}/api/leads`, form);

      setForm({
        name: "",
        email: "",
        phone: "",
        company: "",
        message: "",
      });

      setShowForm(false);
      await fetchLeads();
    } catch (err) {
      alert(
        err.response?.data?.detail ||
        "Could not save the lead. Please check your backend."
      );
    } finally {
      setSaving(false);
    }
  };

 
  const filteredLeads = leads.filter((lead) =>
    `${lead.name || ""} ${lead.email || ""} ${lead.company || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const navigation = [
    { name: "Overview", icon: LayoutDashboard },
    { name: "All Leads", icon: Users },
    { name: "AI Intelligence", icon: BrainCircuit },
    { name: "Follow-ups", icon: MessageSquare },
    { name: "Analytics", icon: BarChart3 },
    { name: "Settings", icon: Settings },
  ];

const stats = [
  {
    label: "Total Leads",
    value: leads.length,
    note: "All captured prospects",
    icon: Users,
    color: "blue"
  },
  {
    label: "High Priority",
    value: leads.filter(
      lead => lead.priority === "High"
    ).length,
    note: "Ready for follow-up",
    icon: BrainCircuit,
    color: "green"
  },
  {
    label: "Low Priority",
    value: leads.filter(
      lead => lead.priority === "Low"
    ).length,
    note: "Need nurturing",
    icon: Users,
    color: "orange"
  },
  {
    label: "Pending Analysis",
    value: leads.filter(
      lead => lead.lead_score == null
    ).length,
    note: "Awaiting AI analysis",
    icon: BrainCircuit,
    color: "purple"
  }
];
  const formatDate = (date) => {
    if (!date) return "—";
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const sidebar = (
    <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
      <div className="brand">
        <div className="brand-icon">
          <BrainCircuit size={25} />
        </div>
        <div>
          <h2>LeadSense<span>AI</span></h2>
          <p>INTELLIGENT CRM</p>
        </div>
        <button className="mobile-close" onClick={() => setMobileMenu(false)}>
          <X size={20} />
        </button>
      </div>

      <div className="workspace-label">WORKSPACE</div>

      <nav className="navigation">
        {navigation.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.name}
              className={`nav-item ${activePage === item.name ? "active" : ""}`}
              onClick={() => {
                setActivePage(item.name);
                setMobileMenu(false);
              }}
            >
              <Icon size={19} />
              <span>{item.name}</span>
              {item.name === "All Leads" && (
                <span className="nav-count">{leads.length}</span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <div className="upgrade-card">
          <div className="upgrade-icon"><BrainCircuit size={21} /></div>
          <h3>AI-powered growth</h3>
          <p>Turn conversations into opportunities.</p>
          <button onClick={() => setActivePage("AI Intelligence")}>
            Explore AI <span>→</span>
          </button>
        </div>
        <div className="profile">
          <div className="avatar">LS</div>
          <div className="profile-info">
            <strong>Workspace Admin</strong>
            <span>Administrator</span>
          </div>
          <Settings size={18} className="profile-settings" />
        </div>
      </div>
    </aside>
  );

  const companyData = Object.entries(
  leads.reduce((acc, lead) => {
    const company = lead.company || "Unknown";
    acc[company] = (acc[company] || 0) + 1;
    return acc;
  }, {})
).map(([name, count]) => ({
  name,
  leads: count
}));

const statusData = Object.entries(
  leads.reduce((acc, lead) => {
    const status = lead.status || "New";
    acc[status] = (acc[status] || 0) + 1;
    return acc;
  }, {})
).map(([name, value]) => ({
  name,
  value
}));

const COLORS = ["#7952e9", "#38bdf8", "#34c38f", "#f59e0b"];

  return (
    <div className="app-shell">
      {sidebar}
      {mobileMenu && (
        <div className="mobile-overlay" onClick={() => setMobileMenu(false)} />
      )}

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button className="menu-button" onClick={() => setMobileMenu(true)}>
              <Menu size={22} />
            </button>
            <div>
              <div className="breadcrumb">Workspace / <strong>{activePage}</strong></div>
              <h1>{activePage}</h1>
            </div>
          </div>

          <div className="topbar-actions">
            <div className="connection-status">
              <span className="status-dot" />
              Backend connected
            </div>
            <button className="icon-button" aria-label="Notifications">
              <Bell size={19} />
              <span className="notification-dot" />
            </button>
            <div className="top-avatar">LS</div>
          </div>
        </header>

        <div className="page-content">
          
{activePage === "Analytics" && (
  <section className="panel">

    <div className="panel-heading">
      <div>
        <h2>Lead Analytics</h2>
        <p>Real-time insights into your sales pipeline.</p>
      </div>

      <button
        className="text-button"
        onClick={fetchAnalytics}
        disabled={analyticsLoading}
      >
        <RefreshCw size={16} />
        {analyticsLoading ? "Refreshing..." : "Refresh"}
      </button>
    </div>

    {analyticsLoading && !analytics && (
      <div className="empty-state">Loading analytics...</div>
    )}

    {analyticsError && (
      <div className="error-banner">
        {analyticsError}
        <button onClick={fetchAnalytics}>Retry</button>
      </div>
    )}

    {analytics && (
      <>
        {/* SUMMARY CARDS */}
        <div className="stats-grid">

          <div className="stat-card">
            <p>Total Leads</p>
            <h3>{analytics.total_leads}</h3>
          </div>

          <div className="stat-card">
            <p>AI Scored Leads</p>
            <h3>{analytics.ai_performance.ai_scored_leads}</h3>
          </div>

          <div className="stat-card">
            <p>Average AI Score</p>
            <h3>{analytics.ai_performance.average_lead_score}/100</h3>
          </div>

          <div className="stat-card">
            <p>Conversion Rate</p>
            <h3>{analytics.conversion.conversion_rate}%</h3>
          </div>

        </div>

        {/* AI PRIORITY AND STATUS */}
        <div className="dashboard-grid">

          <div className="panel">
            <h3>AI Priority Distribution</h3>

            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={[
                    {
                      name: "High",
                      value: analytics.priority_distribution.high
                    },
                    {
                      name: "Medium",
                      value: analytics.priority_distribution.medium
                    },
                    {
                      name: "Low",
                      value: analytics.priority_distribution.low
                    },
                    {
                      name: "Unscored",
                      value: analytics.priority_distribution.unscored
                    }
                  ]}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={95}
                  label
                >
                  {COLORS.map((color, index) => (
                    <Cell key={index} fill={color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="panel">
            <h3>Lead Status Distribution</h3>

            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={Object.entries(
                  analytics.status_distribution
                ).map(([name, value]) => ({
                  name,
                  value
                }))}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar
                  dataKey="value"
                  fill="#7952e9"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

        </div>

        {/* MONTHLY LEAD ACQUISITION */}
        <div className="panel">
          <h3>Monthly Lead Acquisition</h3>

          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={analytics.monthly_leads}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar
                dataKey="total"
                name="Total Leads"
                fill="#38bdf8"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* CONVERSION SUMMARY */}
        <div className="panel">
          <h3>Conversion Performance</h3>

          <div className="stats-grid">
            <div className="stat-card">
              <p>Converted Leads</p>
              <h3>
                {analytics.conversion.converted_leads}
              </h3>
            </div>

            <div className="stat-card">
              <p>Unscored Leads</p>
              <h3>
                {analytics.priority_distribution.unscored}
              </h3>
            </div>
          </div>
        </div>

      </>
    )}

  </section>
)}

          {activePage === "Overview" && (
            <>
              <section className="welcome-row">
                <div>
                  <h2>Welcome to LeadSense AI 👋</h2>
                  <p>Here's what's happening with your leads today.</p>
                </div>
                <button className="primary-button" onClick={() => setShowForm(true)}>
                  <Plus size={18} /> Add New Lead
                </button>
              </section>

              {error && (
                <div className="error-banner">
                  <span>{error}</span>
                  <button onClick={fetchLeads}><RefreshCw size={16} /> Retry</button>
                </div>
              )}

              <section className="stats-grid">
                {stats.map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <div className="stat-card" key={stat.label}>
                      <div className="stat-top">
                        <div>
                          <p>{stat.label}</p>
                          <h3>{loading ? "—" : stat.value}</h3>
                        </div>
                        <div className={`stat-icon ${stat.color}`}>
                          <Icon size={21} />
                        </div>
                      </div>
                      <span className="stat-note">{stat.note}</span>
                    </div>
                  );
                })}
              </section>

              <section className="dashboard-grid">
                <div className="panel leads-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Recent Leads</h3>
                      <p>Your latest captured prospects</p>
                    </div>
                    <button className="text-button" onClick={() => setActivePage("All Leads")}>
                      View all →
                    </button>
                  </div>

                  {loading ? (
                    <div className="empty-state">Loading leads...</div>
                  ) : leads.length === 0 ? (
                    <div className="empty-state">
                      <div className="empty-icon"><Users size={27} /></div>
                      <h3>No leads yet</h3>
                      <p>Add your first lead to get started.</p>
                      <button className="primary-button" onClick={() => setShowForm(true)}>
                        <Plus size={17} /> Add Lead
                      </button>
                    </div>
                  ) : (
                    <div className="table-wrap">
                      <table>
                        <thead>
                          <tr>
                            <th>LEAD</th>
                            <th>COMPANY</th>
                            <th>DATE ADDED</th>
                            <th>STATUS</th>
                            <th>AI ANALYSIS</th>
                          </tr>
                        </thead>
                        <tbody>
                          {leads.slice(0, 5).map((lead) => (
                            <tr key={lead.id}>
                              <td>
                                <div className="lead-person">
                                  <div className="lead-avatar">
                                    {(lead.name || "?").charAt(0).toUpperCase()}
                                  </div>
                                  <div>
                                    <strong>{lead.name}</strong>
                                    <span>{lead.email || lead.phone || "No contact details"}</span>
                                  </div>
                                </div>
                              </td>
                              <td>{lead.company || "—"}</td>
                              <td>{formatDate(lead.created_at)}</td>
                              <td>
                                <span className="lead-status">
                                  {lead.status || "New"}
                                </span>
                              </td>
                              <td>
  {lead.lead_score != null ? (
    <div>
      <strong>{lead.lead_score}/100</strong>
      <span className={`priority-badge ${(lead.priority || "low").toLowerCase()}`}>
        {lead.priority}
      </span>
    </div>
  ) : (
    <span className="pending-badge">
      Not Analyzed
    </span>
  )}
</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                <div className="panel intelligence-panel">
                  <div className="ai-heading">
                    <div className="ai-symbol"><BrainCircuit size={23} /></div>
                    <span>AI INTELLIGENCE</span>
                  </div>
                  <h3>Smarter lead management starts here.</h3>
                  <p>Use AI to understand customer intent, identify promising leads, and create better follow-ups.</p>
                  <div className="ai-feature">
                    <span><Target size={17} /></span>
                    Intelligent lead scoring
                  </div>
                  <div className="ai-feature">
                    <span><MessageSquare size={17} /></span>
                    AI follow-up generation
                  </div>
                  <div className="ai-feature">
                    <span><TrendingUp size={17} /></span>
                    Lead insights and analytics
                  </div>
                  <button className="ai-button" onClick={() => setActivePage("AI Intelligence")}>
                    Explore AI features →
                  </button>
                </div>
              </section>
            </>
          )}

          {activePage === "All Leads" && (
            <section className="panel all-leads-panel">
              <div className="panel-heading">
                <div>
                  <h3>All Leads</h3>
                  <p>Manage your captured prospects in one place.</p>
                </div>
                <button className="primary-button" onClick={() => setShowForm(true)}>
                  <Plus size={18} /> Add New Lead
                </button>
              </div>
              <div className="search-box">
                <Search size={18} />
                <input
                  placeholder="Search by name, email or company..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              {loading ? (
                <div className="empty-state">Loading leads...</div>
              ) : filteredLeads.length === 0 ? (
                <div className="empty-state">No matching leads found.</div>
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>LEAD</th>
                        <th>PHONE</th>
                        <th>COMPANY</th>
                        <th>MESSAGE</th>
                        <th>DATE</th>
                        <th>STATUS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredLeads.map((lead) => (
                        <tr key={lead.id}>
                          <td>
                            <div className="lead-person">
                              <div className="lead-avatar">{(lead.name || "?").charAt(0).toUpperCase()}</div>
                              <div><strong>{lead.name}</strong><span>{lead.email || "—"}</span></div>
                            </div>
                          </td>
                          <td>{lead.phone || "—"}</td>
                          <td>{lead.company || "—"}</td>
                          <td className="message-cell">{lead.message || "—"}</td>
                          <td>{formatDate(lead.created_at)}</td>
                                                    <td>
                            <span className="lead-status">{lead.status || "New"}</span>
                          </td>
                          <td>
                            <button
                              className="ai-analyze-button"
                              disabled={analyzingLeadId === lead.id}
                              onClick={() => analyzeLead(lead.id)}
                            >
                              <BrainCircuit size={15} />
                              {analyzingLeadId === lead.id ? "Analyzing..." : "Analyze"}
                            </button>
                          </td>
                                                  </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

         
                    {/* {activePage !== "Overview" &&
            activePage !== "All Leads" &&
            activePage !== "Follow-ups" &&
            activePage !== "AI Intelligence" &&
            activePage !== "Analytics" &&
            activePage !== "Settings" && ( */}

{/* 
            {activePage === "Analytics" || activePage === "Settings" ? (
                  <section className="panel coming-soon">
                    <div className="coming-icon">
                      <BrainCircuit size={34} />
                    </div>

                    <h2>{activePage}</h2> */}


                    {/* <p>
                      This section is part of the LeadSense AI dashboard.
                      We'll implement its functionality in the next steps.
                    </p>

                    <button
                      className="primary-button"
                      onClick={() => setActivePage("Overview")}
                    >
                      Back to Overview
                    </button>
                  </section>
                ) : null}
              <section className="panel coming-soon">
                <div className="coming-icon">
                  <BrainCircuit size={34} />
                </div>

                <h2>{activePage}</h2>

                <p>
                  This section is part of the LeadSense AI dashboard.
                  We'll implement its functionality in the next steps.
                </p>

                <button
                  className="primary-button"
                  onClick={() => setActivePage("Overview")}
                >
                  Back to Overview
                </button>
              </section>
                 */}

            {activePage === "Settings" && (
  <div className="page-content">

    <div className="page-header">
      <h2>Settings</h2>
      <p>Manage your LeadSense AI workspace and application configuration.</p>
    </div>

    {/* Workspace Information */}
    <div className="settings-card">
      <div className="settings-heading">
        <div className="settings-icon">
          <Users size={22} />
        </div>
        <div>
          <h3>Workspace Information</h3>
          <p>Your workspace details</p>
        </div>
      </div>

      <div className="settings-details">
        <div className="settings-item">
          <label>Workspace Name</label>
          <strong>LeadSense AI</strong>
        </div>

        <div className="settings-item">
          <label>Platform</label>
          <strong>AI Lead Intelligence Platform</strong>
        </div>

        <div className="settings-item">
          <label>Account Type</label>
          <strong>Administrator</strong>
        </div>
      </div>
    </div>

    {/* Application Status */}
    <div className="settings-card">
      <div className="settings-heading">
        <div className="settings-icon">
          <Activity size={22} />
        </div>
        <div>
          <h3>Application Status</h3>
          <p>Monitor your platform services</p>
        </div>
      </div>

      <div className="settings-status-list">

        <div className="settings-status-item">
          <div>
            <strong>Backend Connection</strong>
            <p>FastAPI server · Port 8000</p>
          </div>
          <span className={`settings-status ${error ? "status-offline" : loading ? "status-pending" : "status-online"}`}>
            {error ? "Disconnected" : loading ? "Checking..." : "Connected"}
          </span>
        </div>

        <div className="settings-status-item">
          <div>
            <strong>AI Lead Analysis</strong>
            <p>Intelligent lead scoring and analysis</p>
          </div>
          <span className="settings-status status-online">
            Available
          </span>
        </div>

        <div className="settings-status-item">
          <div>
            <strong>AI Follow-up Assistant</strong>
            <p>Email and WhatsApp message generation</p>
          </div>
          <span className="settings-status status-online">
            Available
          </span>
        </div>

      </div>
    </div>

    {/* AI Configuration */}
    <div className="settings-card">
      <div className="settings-heading">
        <div className="settings-icon">
          <BrainCircuit size={22} />
        </div>
        <div>
          <h3>AI Configuration</h3>
          <p>Your AI engine configuration</p>
        </div>
      </div>

      <div className="settings-details">
        <div className="settings-item">
          <label>AI Provider</label>
          <strong>Google Gemini</strong>
        </div>

        <div className="settings-item">
          <label>AI Model</label>
          <strong>>Gemini 3.5 Flash-Lite</strong>
        </div>

        <div className="settings-item">
          <label>Lead Scoring</label>
          <strong>0–100 Scoring System</strong>
        </div>

        <div className="settings-item">
          <label>Follow-up Language</label>
          <strong>English</strong>
        </div>
      </div>
    </div>

    {/* Data Information */}
    <div className="settings-card">
      <div className="settings-heading">
        <div className="settings-icon">
          <Database size={22} />
        </div>
        <div>
          <h3>Data Management</h3>
          <p>Overview of your stored lead information</p>
        </div>
      </div>

      <div className="settings-details">
        <div className="settings-item">
          <label>Total Stored Leads</label>
          <strong>{leads.length}</strong>
        </div>

        <div className="settings-item">
          <label>Database</label>
          <strong>PostgreSQL</strong>
        </div>

        <div className="settings-item">
          <label>Storage Status</label>
          <strong>Managed by Backend</strong>
        </div>
      </div>

      <button
        className="settings-refresh"
        onClick={fetchLeads}
        disabled={loading}
      >
        <RefreshCw size={16} />
        {loading ? "Refreshing..." : "Refresh Data"}
      </button>
    </div>

  </div>
)}
            {activePage === "Follow-ups" && (
            <div className="page-content">

              <div className="page-header">
                <h2>AI Follow-up Assistant</h2>
                <p>Generate personalized customer follow-up messages.</p>
              </div>

              <div className="followup-card">

                <h3>Generate New Follow-up</h3>

                <label>Select Customer</label>

                <select
                  value={selectedLeadId}
                  onChange={(e) => {
                    setSelectedLeadId(e.target.value);
                    setFollowUpResult(null);
                    setFollowUpError("");
                  }}
                >
          <option value="">Choose a lead...</option>

          {leads.map((lead) => (
            <option key={lead.id} value={lead.id}>
              {lead.name} - {lead.company}
            </option>
          ))}
        </select>

        <label>Communication Channel</label>

        <div className="channel-options">
          <button
            className={followUpChannel === "whatsapp" ? "channel-active" : ""}
            onClick={() => setFollowUpChannel("whatsapp")}
          >
            WhatsApp
          </button>

          <button
            className={followUpChannel === "email" ? "channel-active" : ""}
            onClick={() => setFollowUpChannel("email")}
          >
            Email
          </button>
        </div>

        <button
          className="generate-button"
          onClick={generateFollowUp}
          disabled={followUpLoading || !selectedLeadId}
        >
          {followUpLoading ? "Generating..." : "Generate AI Follow-up"}
        </button>

        {followUpError && (
          <div className="error-banner">{followUpError}</div>
        )}

        {followUpResult && (
          <div className="followup-result">

            <h3>Generated Follow-up</h3>

            <p>
              Customer: {followUpResult.customer_name}
            </p>

            <p>
              Lead Score: {followUpResult.lead_score}/100
            </p>

            <textarea
              className="followup-message"
              rows={12}
              value={followUpResult.follow_up_message}
              onChange={(e) =>
                setFollowUpResult({
                  ...followUpResult,
                  follow_up_message: e.target.value
                })
              }
            />

            <button
              className="copy-button"
              onClick={() =>
                navigator.clipboard.writeText(
                  followUpResult.follow_up_message
                )
              }
            >
              Copy Message
            </button>

          </div>
        )}

      </div>
    </div>
  )}
          </div>

  {analysisError && (
    <div className="error-banner">{analysisError}</div>
  )}


          {activePage === "AI Intelligence" && (
            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h2>AI Intelligence</h2>
                  <p>Analyze leads and discover customer buying signals.</p>
                </div>
                <BrainCircuit size={28} />
              </div>

              <h3>Analyze Your Leads</h3>

              {leads.length === 0 ? (
                <p>No leads available. Add a lead to get started.</p>
              ) : (
                leads.map((lead) => (
                  <div className="lead-person" key={lead.id}>
                    <div>
                      <strong>{lead.name}</strong>
                      <span>{lead.company || "No company"}</span>
                    </div>

                    <button
                      className="ai-analyze-button"
                      disabled={analyzingLeadId === lead.id}
                      onClick={() => analyzeLead(lead.id)}
                    >
                      {analyzingLeadId === lead.id
                        ? "Analyzing..."
                        : "Analyze"}
                    </button>
                  </div>
                ))
              )}
            </section>
          )}


{/* 
{activePage === "follow-ups" && (
  <div className="page-content">
    <div className="page-header">
      <div>
        <h2>AI Follow-up Assistant</h2>
        <p>Generate personalized customer follow-up messages.</p>
      </div>
    </div>

    <div className="followup-card">

      <h3>Generate New Follow-up</h3>

      <label>Select Customer</label>

      <select
        value={selectedLeadId}
        onChange={(e) => {
          setSelectedLeadId(e.target.value);
          setFollowUpResult(null);
          setFollowUpError("");
        }}
      >
        <option value="">Choose a lead...</option>

        {leads.map((lead) => (
          <option key={lead.id} value={lead.id}>
            {lead.name} - {lead.company}
          </option>
        ))}
      </select>

      <label>Communication Channel</label>

      <div className="channel-options">
        <button
          className={followUpChannel === "whatsapp" ? "channel-active" : ""}
          onClick={() => {
            setFollowUpChannel("whatsapp");
            setFollowUpResult(null);
          }}
        >
          <MessageCircle size={17} />
          WhatsApp
        </button>

        <button
          className={followUpChannel === "email" ? "channel-active" : ""}
          onClick={() => {
            setFollowUpChannel("email");
            setFollowUpResult(null);
          }}
        >
          <Mail size={17} />
          Email
        </button>
      </div>

      <button
        className="generate-button"
        onClick={generateFollowUp}
        disabled={followUpLoading || !selectedLeadId}
      >
        <BrainCircuit size={17} />
        {followUpLoading ? "Generating..." : "Generate AI Follow-up"}
      </button>

      {followUpError && (
        <p className="error-banner">{followUpError}</p>
      )}

      {followUpResult && (
        <div className="followup-result">

          <div className="result-header">
            <div>
              <h3>Generated Follow-up</h3>
              <p>{followUpResult.customer_name}</p>
            </div>

            <span className={`priority-badge ${
              String(followUpResult.priority).toLowerCase()
            }`}>
              {followUpResult.priority} Priority
            </span>
          </div>

          <div className="followup-meta">
            <span>Channel: {followUpResult.channel}</span>
            <span>Lead Score: {followUpResult.lead_score}/100</span>
          </div>

          <textarea
            className="followup-message"
            value={followUpResult.follow_up_message}
            onChange={(e) =>
              setFollowUpResult({
                ...followUpResult,
                follow_up_message: e.target.value
              })
            }
            rows={12}
          />

          <button
            className="copy-button"
            onClick={() =>
              navigator.clipboard.writeText(
                followUpResult.follow_up_message
              )
            }
          >
            <Copy size={16} />
            Copy Message
          </button>

        </div>
      )}

    </div>
  </div>
)} */}


          {/* {activePage === "AI Intelligence" && (
            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h2>AI Intelligence</h2>
                  <p>Analyze leads and discover customer buying signals.</p>
                </div>
                <BrainCircuit size={28} />
              </div>

              <h3>Analyze Your Leads</h3>

              {leads.length === 0 ? (
                <p>No leads available. Add a lead to get started.</p>
              ) : (
                leads.map((lead) => (
                  <div className="lead-person" key={lead.id}>
                    <div>
                      <strong>{lead.name}</strong>
                      <span>{lead.company || "No company"}</span>
                    </div>

                    <button
                      className="ai-analyze-button"
                      disabled={analyzingLeadId === lead.id}
                      onClick={() => analyzeLead(lead.id)}
                    >
                      {analyzingLeadId === lead.id
                        ? "Analyzing..."
                        : "Analyze"}
                    </button>
                  </div>
                ))
              )}
            </section>
          )} */}


  {activePage === "AI Intelligence" && analysisResult && (
  <div className="analysis-card">

    <div className="panel-heading">
      <div>
        <div className="ai-heading">
          <BrainCircuit size={16} />
          LEADSENSE AI INTELLIGENCE
        </div>
        <h3>{analysisResult.customer_name}</h3>
        <p>AI-powered lead evaluation</p>
      </div>

      <span className={`priority-badge ${String(
        analysisResult.category
      ).toLowerCase()}`}>
        {analysisResult.category} Priority
      </span>
    </div>

    <div className="score-display">
      <div>
        <span>Overall Lead Score</span>
        <div className="score-progress">
          <div
            style={{
              width: `${Math.min(100, Math.max(0, analysisResult.score || 0))}%`
            }}
          />
        </div>
        <small>AI purchase readiness assessment</small>
      </div>

      <strong>{analysisResult.score}/100</strong>
    </div>

    <h4 className="section-subtitle">Customer Intelligence</h4>

    <div className="intelligence-grid">

      <div className="intelligence-item">
        <span>Purchase Intent</span>
        <strong>{analysisResult.analysis?.intent || "N/A"}</strong>
      </div>

      <div className="intelligence-item">
        <span>Urgency</span>
        <strong>{analysisResult.analysis?.urgency || "N/A"}</strong>
      </div>

      <div className="intelligence-item">
        <span>Budget</span>
        <strong>{analysisResult.analysis?.budget || "N/A"}</strong>
      </div>

      <div className="intelligence-item">
        <span>Purchase Timeline</span>
        <strong>{analysisResult.analysis?.timeline || "N/A"}</strong>
      </div>

      <div className="intelligence-item full-width">
        <span>Product / Service</span>
        <strong>
          {analysisResult.analysis?.product_or_service || "N/A"}
        </strong>
      </div>

    </div>

    <h4 className="section-subtitle">Score Breakdown</h4>

    <div className="breakdown-list">
      {[
        ["Purchase Intent", "purchase_intent", 30],
        ["Urgency", "urgency", 25],
        ["Timeline", "timeline", 20],
        ["Budget Readiness", "budget_readiness", 15],
        ["Requirement Clarity", "requirement_clarity", 10]
      ].map(([label, key, max]) => {
        const points = analysisResult.score_breakdown?.[key] ?? 0;

        return (
          <div className="breakdown-item" key={key}>
            <div className="breakdown-label">
              <span>{label}</span>
              <strong>{points}/{max}</strong>
            </div>

            <div className="breakdown-track">
              <div
                style={{
                  width: `${Math.min(100, Math.max(0, points / max * 100))}%`
                }}
              />
            </div>
          </div>
        );
      })}
    </div>

    <h4 className="section-subtitle">Customer Requirements</h4>

    <ul className="requirements-list">
      {(analysisResult.analysis?.requirements || []).map(
        (requirement, index) => (
          <li key={index}>{requirement}</li>
        )
      )}
    </ul>

    <h4 className="section-subtitle">AI Explanation</h4>

    <p className="ai-explanation">
      {analysisResult.analysis?.explanation || "No explanation available."}
    </p>

    <div className="recommended-action">
      <strong>Recommended Next Action</strong>
      <p>{analysisResult.recommended_action}</p>
    </div>

  </div>
)}


      </main>

      {showForm && (
        <div className="modal-backdrop" onClick={() => setShowForm(false)}>
          <div className="lead-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-heading">
              <div>
                <h2>Add New Lead</h2>
                <p>Enter the prospect's contact information.</p>
              </div>
              <button className="icon-button" onClick={() => setShowForm(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={addLead}>
              <label>Full Name *</label>
              <div className="form-input">
                <Users size={17} />
                <input required placeholder="Enter full name" value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>

              <label>Email Address</label>
              <div className="form-input">
                <Mail size={17} />
                <input type="email" placeholder="name@example.com" value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>

              <label>Phone Number</label>
              <div className="form-input">
                <Phone size={17} />
                <input placeholder="Enter phone number" value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>

              <label>Company</label>
              <div className="form-input">
                <Building2 size={17} />
                <input placeholder="Company name" value={form.company}
                  onChange={(e) => setForm({ ...form, company: e.target.value })} />
              </div>

              <label>Customer Message *</label>
              <textarea required rows="4" placeholder="What did the customer ask about?"
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })} />

              <div className="modal-actions">
                <button type="button" className="cancel-button" onClick={() => setShowForm(false)}>
                  Cancel
                </button>
                <button type="submit" className="primary-button" disabled={saving}>
                  {saving ? "Saving..." : <><Plus size={17} /> Save Lead</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
