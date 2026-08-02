import { Suspense, lazy } from "react";
import { createHashRouter, RouterProvider } from "react-router-dom";
import { Layout } from "./components/Layout";
import { PageSkeleton } from "./components/PageSkeleton";

const Overview = lazy(() => import("./pages/Overview"));
const Flights = lazy(() => import("./pages/Flights"));
const Gates = lazy(() => import("./pages/Gates"));
const Passengers = lazy(() => import("./pages/Passengers"));
const BaggagePage = lazy(() => import("./pages/Baggage"));
const Security = lazy(() => import("./pages/Security"));
const Maintenance = lazy(() => import("./pages/Maintenance"));
const Staff = lazy(() => import("./pages/Staff"));
const Analytics = lazy(() => import("./pages/Analytics"));

function withSuspense(node: React.ReactNode) {
  return <Suspense fallback={<PageSkeleton />}>{node}</Suspense>;
}

const router = createHashRouter([
  {
    element: <Layout />,
    children: [
      { index: true, element: withSuspense(<Overview />), handle: { title: "Overview", subtitle: "Indira Gandhi International Airport · Terminal 3" } },
      { path: "flights", element: withSuspense(<Flights />), handle: { title: "Flight Monitoring", subtitle: "Live board, delays and schedule tracking" } },
      { path: "gates", element: withSuspense(<Gates />), handle: { title: "Gate Management", subtitle: "Occupancy and assignment across 36 gates" } },
      { path: "passengers", element: withSuspense(<Passengers />), handle: { title: "Passenger Monitoring", subtitle: "Manifest, demographics and journey tracking" } },
      { path: "baggage", element: withSuspense(<BaggagePage />), handle: { title: "Baggage Tracking", subtitle: "Handling lifecycle and belt operations" } },
      { path: "security", element: withSuspense(<Security />), handle: { title: "Security Screening", subtitle: "Checkpoint throughput and lane load" } },
      { path: "maintenance", element: withSuspense(<Maintenance />), handle: { title: "Maintenance", subtitle: "Engineering work orders and aircraft reliability" } },
      { path: "staff", element: withSuspense(<Staff />), handle: { title: "Staff Management", subtitle: "Workforce roster and shift coverage" } },
      { path: "analytics", element: withSuspense(<Analytics />), handle: { title: "Analytics", subtitle: "Cross-dataset operational insights" } },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
