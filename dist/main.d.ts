type tStatus = "todo" | "inprogress" | "completed";
declare global {
    interface Window {
        moveTask: (id: string, newStatus: tStatus) => void;
        openEditModal: (id: string) => void;
        deleteTask: (id: string) => void;
    }
}
export {};
//# sourceMappingURL=main.d.ts.map