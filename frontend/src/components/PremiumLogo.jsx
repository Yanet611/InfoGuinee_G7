import React from 'react';

const PremiumLogo = ({ size = "md", centered = false }) => {
    const sizes = {
        sm: "w-10 h-10",
        md: "w-14 h-14",
        lg: "w-24 h-24",
        xl: "w-32 h-32"
    };

    return (
        <div className={`flex flex-col items-center ${centered ? 'mx-auto' : ''}`}>
            <div className={`${sizes[size]} rounded-[30%] bg-gradient-to-br from-primary to-primary-deep flex items-center justify-center shadow-2xl shadow-primary/30 relative group transition-transform hover:scale-110 duration-500`}>
                <div className="absolute inset-0 rounded-[30%] bg-white/20 blur opacity-0 group-hover:opacity-100 transition-opacity" />
                <span className="text-white font-black text-2xl select-none tracking-tighter">IG</span>
            </div>
            {size === "xl" && (
                <div className="mt-8 text-center space-y-1">
                    <h1 className="text-3xl font-black tracking-tighter uppercase">
                        Info<span className="text-primary">Guinée</span>
                    </h1>
                    <p className="text-[10px] font-black uppercase tracking-[0.4em] text-text-muted">Premium News Network</p>
                </div>
            )}
        </div>
    );
};

export default PremiumLogo;
