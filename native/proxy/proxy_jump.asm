.DATA
EXTERN pfnTasselProxy_vSetDdrawflag:dq
EXTERN pfnTasselProxy_AlphaBlend:dq
EXTERN pfnTasselProxy_DllInitialize:dq
EXTERN pfnTasselProxy_GradientFill:dq
EXTERN pfnTasselProxy_TransparentBlt:dq

.CODE
TasselProxy_vSetDdrawflag PROC
    jmp pfnTasselProxy_vSetDdrawflag
TasselProxy_vSetDdrawflag ENDP

TasselProxy_AlphaBlend PROC
    jmp pfnTasselProxy_AlphaBlend
TasselProxy_AlphaBlend ENDP

TasselProxy_DllInitialize PROC
    jmp pfnTasselProxy_DllInitialize
TasselProxy_DllInitialize ENDP

TasselProxy_GradientFill PROC
    jmp pfnTasselProxy_GradientFill
TasselProxy_GradientFill ENDP

TasselProxy_TransparentBlt PROC
    jmp pfnTasselProxy_TransparentBlt
TasselProxy_TransparentBlt ENDP

END
