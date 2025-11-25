import {  useMemo } from "react";
import { useGetList, Translate, useGetIdentity } from "ra-core";
import { subDays, startOfDay } from "date-fns";
import { Breadcrumb, BreadcrumbPage } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";

import Welcome from "./Welcome";
import MonthlyRevenue from "./MonthlyRevenue";
import NbNewOrders from "./NbNewOrders";
import PendingOrders from "./PendingOrders";
import PendingReviews from "./PendingReviews";
import NewCustomers from "./NewCustomers";
import OrderChart from "./OrderChart";
import RecentOrdersTable from "./RecentOrdersTable";

import { Order } from "../types";

export const Dashboard = () => {
  const aMonthAgo = useMemo(() => subDays(startOfDay(new Date()), 30), []);
  const { data } = useGetIdentity();
 
  const { data: orders } = useGetList<Order>("orders", {
    filter: { date_gte: aMonthAgo.toISOString() },
    sort: { field: "date", order: "DESC" },
    pagination: { page: 1, perPage: 50 },
  });

  const recentOrders = useMemo<Order[]>(() => {
    if (!orders) return [];
    return orders.filter((order) => order.status !== "cancelled");
  }, [orders]);






  return (
    <>
      <Breadcrumb>
        <BreadcrumbPage>
          <Translate i18nKey="ra.page.dashboard">Home</Translate>
        </BreadcrumbPage>
      </Breadcrumb>
      <Welcome />
      <div>
        <pre>{JSON.stringify(data, null, 2)}</pre>
        {/* <Button onClick={() => {
          fetch("/api/v1", {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
            },
          })
            .then(res => res.json())
            .then(data => console.log(data));
        }}>
          Get Quotations
        </Button> */}
      </div>
      <div className="flex flex-col gap-4 mb-4">
        {/* Stats Cards Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <MonthlyRevenue />
          <NbNewOrders />
          <PendingReviews />
        </div>
        
        {/* Main Content Area */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Left Column */}
          <div className="flex flex-col gap-4">
            <OrderChart orders={recentOrders} />
            <PendingOrders orders={recentOrders} />
          </div>
          
          {/* Right Column */}
          <div className="flex flex-col gap-4">
            <NewCustomers />
          </div>
        </div>
        
        {/* Recent Orders Table */}
        <RecentOrdersTable orders={recentOrders} />
      </div>
    </>
  );
};

export default Dashboard;
