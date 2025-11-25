
import { MessageCircle } from "lucide-react";

import { useGetList, useTranslate } from "ra-core";

import CardWithIcon from "./CardWithIcon";
//import StarRatingField from "../reviews/StarRatingField";
import { Review } from "../types";

const PendingReviews = () => {
  const translate = useTranslate();
  const {

    total,

  } = useGetList<Review>("reviews", {
    filter: { status: "pending" },
    sort: { field: "date", order: "DESC" },
    pagination: { page: 1, perPage: 100 },
  });

  return (
    <CardWithIcon
      to="/reviews"
      icon={MessageCircle}
      title={translate("pos.dashboard.pending_reviews")}
      subtitle={total}
    >
  
    
    </CardWithIcon>
  );
};

export default PendingReviews;
