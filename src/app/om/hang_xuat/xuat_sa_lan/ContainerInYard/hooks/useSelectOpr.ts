import { SelectOption } from "@/model/select";
import { getOPRShipKey } from "@/services/selectTableApi";
import { useEffect, useState } from "react";

export const useSelectOpr = (shipKey: string | null) => {
  const [oprOptions, setOprOptions] = useState<SelectOption[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        if (!shipKey) {
          setOprOptions([]);
          return;
        }

        const response = await getOPRShipKey(shipKey);
        const data = response.data.data;
        setOprOptions(data);
      } catch (error) {
        console.error("Error fetching operator data:", error);
        setOprOptions([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [shipKey]);

  return {
    oprOptions,
    loading,
  };
};
