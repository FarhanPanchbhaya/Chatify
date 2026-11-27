import { MessageCircle } from "lucide-react";

const SidebarSkeleton = () => {
    const skeletonContacts = Array(8).fill(null);

    return (
        <aside className="h-full w-full md:w-80 lg:w-96 border-r border-base-300 flex flex-col">
            <div className="border-b border-base-300 w-full p-4 space-y-3">
                <div className="flex items-center gap-2">
                    <MessageCircle className="size-5 text-primary" />
                    <span className="font-semibold">Messages</span>
                </div>
                <div className="skeleton h-9 w-full rounded-full" />
            </div>

            <div className="overflow-y-auto w-full py-2">
                {skeletonContacts.map((_, idx) => (
                    <div key={idx} className="w-full px-4 py-3 flex items-center gap-3">
                        <div className="skeleton size-11 rounded-full shrink-0" />
                        <div className="flex-1 min-w-0 space-y-2">
                            <div className="skeleton h-4 w-32" />
                            <div className="skeleton h-3 w-44" />
                        </div>
                    </div>
                ))}
            </div>
        </aside>
    );
};

export default SidebarSkeleton;
