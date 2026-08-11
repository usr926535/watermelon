cc.Class({
    extends: cc.Component,

    properties: {

    },

    onLoad(){
        
    },
    
    init:function(i_type){
        this.block_type=i_type;
        this.can_hit=true;
        this.i_over=0
    },

    onBeginContact: function (contact, selfCollider, otherCollider) {
        var js_otherBlock=otherCollider.node.getComponent('block')
        if(js_otherBlock&&this.can_hit)//防止撞墙和碰撞重复计算
        if(this.block_type==js_otherBlock.block_type){
           this.can_hit=false;
           js_otherBlock.can_hit=false;

            var pos_self=this.node.getPosition()
            var pos_other=otherCollider.node.getPosition()
            var pos_min=pos_self
            if(pos_min.y>pos_other.y){
                pos_min=pos_other
            }

            
            this.node.removeFromParent()
            otherCollider.node.removeFromParent()
            show.playSound()

            var block_wh=this.node.width
            show.createBoom(this.block_type,pos_self,block_wh)
            show.createBoom(this.block_type,pos_other,block_wh)

            show.addScore(this.block_type)
            
            this.scheduleOnce(function() {
                if(this.block_type < 10){// 最大碰撞还是最大
                    show.createBlock(this.block_type+1,pos_min,true);
                }else{
                    show.createBlock(10,pos_min,true);
                }
            }.bind(this), 0.1);
        }

            
        
    },

    // 只在两个碰撞体结束接触时被调用一次
    onEndContact: function (contact, selfCollider, otherCollider) {
    },

    // 每次将要处理碰撞体接触逻辑时被调用
    onPreSolve: function (contact, selfCollider, otherCollider) {
    },

    // 每次处理完碰撞体接触逻辑时被调用
    onPostSolve: function (contact, selfCollider, otherCollider) {
    },



    update(dt){
       if(show.is_over){
        return
       }

        var y_top=this.node.y+this.node.height/2;
        if(y_top>370){
            this.i_over++;
            if(this.i_over>120){//2秒钟
                show.gameOver()
            }
        }else{
            this.i_over=0
        }
    }  
});
