export const makeActionCreator =
    (type : any) =>
    (...args : any) => {
        const action : any = { type }
        action['payload'] = args[0]
        return action
    }
