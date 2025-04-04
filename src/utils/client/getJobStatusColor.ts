/**
 * Determines the background color based on the container's job status
 *
 * @param isStatus - The status flag from the container item
 * @param jobType - Optional job type for additional conditions
 * @returns The appropriate background color string
 */
export const getJobStatusColor = (
  isStatus: boolean,
  jobType?: string
): string => {
  console.log("isStatus", isStatus, "jobType", jobType); // Debugging line

  // If isStatus is true, the container is blocked (needs to be moved)
  if (isStatus === true) {
    console.log("Blocked container detected"); // Debugging line

    return "#FF4D4F"; // Bright red for containers that need to be moved
  }

  // If isStatus is null, this is the target container with job
  if (isStatus === null) {
    return "#52C41A"; // Green for the target container
  }

  // Default color for containers without status
  return "transparent";
};
