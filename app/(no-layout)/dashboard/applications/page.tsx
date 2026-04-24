"use client";

import { File, Funnel, Search } from "lucide-react";
import { useState } from "react";

interface Application {
  id: string;
  program: string;
  university: string;
  status: "pending" | "reviewing" | "accepted" | "rejected";
  submissionDate: string;
  lastUpdated: string;
}

export default function ApplicationsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");

  const applications: Application[] = [
    {
      id: "APP001",
      program: "Computer Science - BSc",
      university: "Tech University",
      status: "pending",
      submissionDate: "2024-03-15",
      lastUpdated: "2024-03-15",
    },
    {
      id: "APP002",
      program: "Business Administration",
      university: "State University",
      status: "reviewing",
      submissionDate: "2024-03-10",
      lastUpdated: "2024-03-12",
    },
    {
      id: "APP003",
      program: "Data Science - MSc",
      university: "Data Institute",
      status: "accepted",
      submissionDate: "2024-03-01",
      lastUpdated: "2024-03-08",
    },
  ];

  const getStatusColor = (status: Application["status"]) => {
    const colors = {
      pending: "bg-yellow-100 text-yellow-800",
      reviewing: "bg-blue-100 text-blue-800",
      accepted: "bg-green-100 text-green-800",
      rejected: "bg-red-100 text-red-800",
    };
    return colors[status];
  };

  const filteredApplications = applications.filter((app) => {
    const matchesSearch =
      app.program.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.university.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === "all" || app.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">My Applications</h1>
        <p className="text-gray-600 mt-2">
          View and manage all your program applications in one place
        </p>
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by program or university..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>

          {/* Status Filter */}
          <div className="sm:w-48 relative">
            <Funnel className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent appearance-none bg-white"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="reviewing">Reviewing</option>
              <option value="accepted">Accepted</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>
      </div>

      {/* Applications List */}
      {filteredApplications.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
          <File className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No applications found
          </h3>
          <p className="text-gray-600">
            Start your admission journey by applying to programs
          </p>
          <button className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition">
            Browse Programs
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredApplications.map((app) => (
            <div
              key={app.id}
              className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        {app.program}
                      </h3>
                      <p className="text-gray-600 mt-1">{app.university}</p>
                    </div>
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(app.status)}`}
                    >
                      {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-4 text-sm text-gray-500">
                    <div>
                      <span className="font-medium">Application ID:</span>{" "}
                      {app.id}
                    </div>
                    <div>
                      <span className="font-medium">Submitted:</span>{" "}
                      {app.submissionDate}
                    </div>
                    <div>
                      <span className="font-medium">Last Updated:</span>{" "}
                      {app.lastUpdated}
                    </div>
                  </div>
                </div>

                <div className="mt-4 md:mt-0 md:ml-6">
                  <button className="w-full md:w-auto px-4 py-2 text-sm font-medium text-indigo-600 hover:text-indigo-800 transition">
                    View Details →
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Application Tips */}
      <div className="mt-8 bg-blue-50 rounded-xl p-6 border border-blue-100">
        <h3 className="font-semibold text-blue-900 mb-2">
          💡 Application Tips
        </h3>
        <p className="text-sm text-blue-800">
          Make sure to complete all required fields and submit your documents
          before the deadline. You can track the status of each application in
          real-time.
        </p>
      </div>
    </div>
  );
}
