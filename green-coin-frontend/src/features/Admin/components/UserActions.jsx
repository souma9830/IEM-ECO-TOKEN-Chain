import { useQueryClient } from "@tanstack/react-query";
import useUserModification from "../hooks/useUserModification";
import { useModal } from "../../../global/context/ModalContext";

const UserActions = ({ userId, currentRole, currentUID, currentStatus }) => {
  const queryClient = useQueryClient();
  const { showAlert, showConfirm, showPrompt } = useModal();
  const {
    promoteUser,
    removeStudent,
    updateUID,
    updateStatus,
    isDeleting,
    isPromoting,
    isUpdatingUID,
    isUpdatingStatus,
    actionError,
  } = useUserModification(userId);

  const handleEdit = async () => {
    const newUID = await showPrompt(
      "Edit RFID UID",
      "Please enter the new UID for the RFID card:",
      currentUID || ""
    );

    if (newUID !== null && newUID.trim() !== "") {
      const res = await updateUID(newUID.trim());
      if (res) {
        await showAlert("Success", "RFID UID updated successfully!");
        queryClient.invalidateQueries({ queryKey: ["students"] });
      }
    }
  };

  const handlePromote = async () => {
    const confirmed = await showConfirm(
      "Change Role",
      `Are you sure you want to change the role of this user?`
    );
    
    if (confirmed) {
      const res = await promoteUser();
      if (res) {
        await showAlert("Success", "User role updated successfully!");
        queryClient.invalidateQueries({ queryKey: ["students"] });
      }
    }
  };

  const handleDelete = async () => {
    const confirmed = await showConfirm(
      "Delete User",
      "Are you sure you want to delete this user? This action cannot be undone."
    );
    
    if (confirmed) {
      const res = await removeStudent();
      if (res) {
        await showAlert("Success", "User deleted successfully!");
        queryClient.invalidateQueries({ queryKey: ["students"] });
      }
    }
  };

  const handleApprove = async () => {
    const confirmed = await showConfirm(
      "Approve User",
      "Are you sure you want to approve this citizen's registration?"
    );
    if (confirmed) {
      const res = await updateStatus("approved");
      if (res) {
        await showAlert("Success", "User approved successfully!");
        queryClient.invalidateQueries({ queryKey: ["students"] });
      }
    }
  };

  const handleReject = async () => {
    const confirmed = await showConfirm(
      "Reject User",
      "Are you sure you want to reject this citizen's registration?"
    );
    if (confirmed) {
      const res = await updateStatus("rejected");
      if (res) {
        await showAlert("Success", "User registration rejected.");
        queryClient.invalidateQueries({ queryKey: ["students"] });
      }
    }
  };

  return (
    <div className="actions" style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
      {currentRole === "user" && currentStatus !== "approved" && (
        <button
          className="approve"
          onClick={handleApprove}
          disabled={isUpdatingStatus || isDeleting}
          style={{
            backgroundColor: '#22c55e',
            color: 'white',
            border: 'none',
            padding: '6px 12px',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '0.8rem',
            fontWeight: 600
          }}
        >
          Approve
        </button>
      )}
      {currentRole === "user" && currentStatus !== "rejected" && (
        <button
          className="reject"
          onClick={handleReject}
          disabled={isUpdatingStatus || isDeleting}
          style={{
            backgroundColor: '#ef4444',
            color: 'white',
            border: 'none',
            padding: '6px 12px',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '0.8rem',
            fontWeight: 600
          }}
        >
          Reject
        </button>
      )}
      <button 
        className="edit" 
        onClick={handleEdit}
        disabled={isUpdatingUID || isPromoting || isDeleting || isUpdatingStatus}
      >
        {isUpdatingUID ? "Updating..." : "Edit"}
      </button>
      <button
        className="change"
        onClick={handlePromote}
        disabled={isPromoting || isDeleting || isUpdatingUID || isUpdatingStatus}
      >
        {isPromoting ? "Changing..." : "Change Role"}
      </button>
      <button
        className="delete"
        onClick={handleDelete}
        disabled={isDeleting || isPromoting || isUpdatingUID || isUpdatingStatus}
      >
        {isDeleting ? "Deleting..." : "Delete"}
      </button>
      {actionError && <p className="error-text">Error: {actionError.message}</p>}
    </div>
  );
};

export default UserActions;
