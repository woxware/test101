import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useTranslate, useReference } from "ra-core";
import { Link } from "react-router";
import { Order, Customer } from "../types";

interface Props {
  orders?: Order[];
}

const OrderRow = ({ order }: { order: Order }) => {
  const { referenceRecord: customer, isPending } = useReference<Customer>({
    reference: "customers",
    id: order.customer_id,
  });

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      ordered: { label: "Pending", variant: "outline" as const, className: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200" },
      delivered: { label: "Completed", variant: "outline" as const, className: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200" },
      cancelled: { label: "Failed", variant: "outline" as const, className: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200" },
    };

    const config = statusConfig[status as keyof typeof statusConfig] || { 
      label: status, 
      variant: "outline" as const,
      className: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
    };

    return (
      <Badge variant={config.variant} className={config.className}>
        {config.label}
      </Badge>
    );
  };

  return (
    <TableRow>
      <TableCell>
        <Link 
          to={`/orders/${order.id}`}
          className="text-blue-600 hover:underline dark:text-blue-400"
        >
          {order.reference}
        </Link>
      </TableCell>
      <TableCell>
        {isPending ? (
          <span className="text-muted-foreground">Loading...</span>
        ) : customer ? (
          `${customer.first_name} ${customer.last_name}`
        ) : (
          <span className="text-muted-foreground">-</span>
        )}
      </TableCell>
      <TableCell>
        {order.total.toLocaleString(undefined, {
          style: "currency",
          currency: "USD",
        })}
      </TableCell>
      <TableCell>
        {getStatusBadge(order.status)}
      </TableCell>
      <TableCell>
        {new Date(order.date).toLocaleDateString()}
      </TableCell>
    </TableRow>
  );
};

const RecentOrdersTable = ({ orders = [] }: Props) => {
  const translate = useTranslate();

  // Get the most recent 5 orders
  const recentOrders = orders.slice(0, 5);

  return (
    <Card>
      <CardContent className="p-6">
        <h2 className="text-xl font-semibold mb-4">
          {translate("pos.dashboard.recent_orders", "Recent Orders")}
        </h2>
        {recentOrders.length === 0 ? (
          <p className="text-muted-foreground text-center py-8">
            {translate("pos.dashboard.no_orders", "No recent orders")}
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>REFERENCE ID</TableHead>
                <TableHead>TYPE</TableHead>
                <TableHead>AMOUNT</TableHead>
                <TableHead>STATUS</TableHead>
                <TableHead>REQUESTED AT</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentOrders.map((order) => (
                <OrderRow key={order.id} order={order} />
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
};

export default RecentOrdersTable;

