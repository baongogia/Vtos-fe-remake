// /* eslint-disable @typescript-eslint/no-explicit-any */
// import { createContext, useContext, useState } from "react";

// type FormContextType = {
//   formData: Record<string, any>;
//   setFormData: React.Dispatch<React.SetStateAction<Record<string, any>>>;
// };

// const FormContext = createContext<FormContextType | null>(null);

// export const FormProvider = ({ children }: any) => {
//   const [formData, setFormData] = useState({});

//   return (
//     <FormContext.Provider value={{ formData, setFormData }}>
//       {children}
//     </FormContext.Provider>
//   );
// };

// export const useFormContext = () => useContext(FormContext);
