import {  IndianRupeeIcon } from "lucide-react";
import { useTranslate } from "ra-core";

import { CardWithIcon } from "./CardWithIcon";



const   MonthlyRevenue = () => {
  const translate = useTranslate();
  return (
    <CardWithIcon
      to="/orders"
      icon={IndianRupeeIcon}
      title={translate("pos.dashboard.monthly_revenue")}
      subtitle={`₹ 13424`}
    />
  );
};

export default MonthlyRevenue;
